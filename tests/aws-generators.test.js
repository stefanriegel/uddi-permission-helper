/**
 * Tests for AWS data module generator functions.
 *
 * Covers: getAwsActions, generateAwsPolicy, generateAwsTerraform, generateAwsGuide
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  AWS_FEATURES,
  AWS_READ_ONLY_POLICY_STATEMENTS,
  getAwsActions,
  generateAwsPolicy,
  generateAwsCli,
  generateAwsTerraform,
  generateAwsGuide
} from '../js/data/aws.js';
import { buildAnnotatedAwsPolicy, getActiveTabArtifact, renderOutput } from '../js/output.js';

// Together these give the complete documented read-only policy.
const AWS_READ_FEATURE_IDS = [
  'vpcIpamDiscovery',
  'ec2Networking',
  's3BucketVisibility',
  'dnsRoute53ReadOnly',
  'cloudForwardingDiscovery'
];

// --- getAwsActions ---

describe('getAwsActions', () => {
  it('returns empty array for empty input', () => {
    const result = getAwsActions([]);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for multiAccount (no actions property)', () => {
    const result = getAwsActions(['multiAccount']);
    assert.deepStrictEqual(result, []);
  });

  it('gives a single capability only its own statements plus ec2:DescribeRegions', () => {
    const statementActions = sids => AWS_READ_ONLY_POLICY_STATEMENTS
      .filter(statement => sids.includes(statement.Sid))
      .flatMap(statement => statement.Action);

    assert.deepStrictEqual(
      getAwsActions(['vpcIpamDiscovery']),
      [...new Set(statementActions(['VPCSubnetRouteReadOnly', 'IPAMReadOnly', 'DirectConnectReadOnly']))].sort()
    );
    assert.deepStrictEqual(
      getAwsActions(['cloudForwardingDiscovery']),
      ['ec2:DescribeRegions', 'ec2:DescribeSubnets', 'ec2:DescribeVpcs', ...statementActions(['Route53ResolverReadOnly'])].sort()
    );
    assert.deepStrictEqual(
      JSON.parse(generateAwsPolicy(['s3BucketVisibility'])).Statement.map(statement => [statement.Sid, statement.Action.length]),
      [['S3BucketMetadataReadOnly', 7], ['VPCSubnetRouteReadOnly', 1], ['Route53ReadOnly', 2]]
    );
  });

  it('gives DNS read-only alone exactly the eight documented Route 53 sync actions', () => {
    const result = getAwsActions(['dnsRoute53ReadOnly']);

    assert.deepStrictEqual(result, [
      'ec2:DescribeRegions',
      'route53:GetHealthCheck',
      'route53:GetHostedZone',
      'route53:ListHealthChecks',
      'route53:ListHostedZones',
      'route53:ListQueryLoggingConfigs',
      'route53:ListResourceRecordSets',
      'route53:ListTagsForResources'
    ]);
    assert.ok(!result.some(action => /^(s3|directconnect|cloudwatch):|^ec2:DescribeInstances$/.test(action)));
  });

  it('gives S3 Bucket Visibility alone the two Route 53 reads that dangling DNS detection needs', () => {
    const result = getAwsActions(['s3BucketVisibility']);

    assert.equal(result.length, 10);
    assert.ok(result.includes('route53:ListHostedZones'));
    assert.ok(result.includes('route53:ListResourceRecordSets'));
    assert.equal(result.filter(action => action.startsWith('route53:')).length, 2);
  });

  it('gives bidirectional DNS alone only its own documented actions', () => {
    const result = getAwsActions(['dnsRoute53Bidirectional']);

    assert.deepStrictEqual(result, [...AWS_FEATURES.dnsRoute53Bidirectional.actions].sort());
    assert.ok(result.includes('ec2:DescribeRegions'));
    assert.ok(!result.some(action => /HealthCheck/.test(action)));
  });

  it('assigns every documented read-only action to at least one capability', () => {
    const covered = new Set(
      Object.keys(AWS_FEATURES).flatMap(id => getAwsActions([id]))
    );

    for (const action of AWS_READ_ONLY_POLICY_STATEMENTS.flatMap(statement => statement.Action)) {
      assert.ok(covered.has(action), `${action} belongs to no capability`);
    }
  });

  it('returns sorted unique actions for a single capability', () => {
    const result = getAwsActions(['vpcIpamDiscovery']);
    assert.equal(result.length, 32);
    assert.equal(result.length, new Set(result).size, 'should have no duplicates');
    const sorted = [...result].sort();
    assert.deepStrictEqual(result, sorted, 'should be sorted alphabetically');
  });

  it('does not duplicate actions shared by two capabilities', () => {
    const result = getAwsActions(['vpcIpamDiscovery', 'ec2Networking']);
    assert.equal(result.length, 50);
    assert.equal(result.length, new Set(result).size, 'should have no duplicates');
  });

  it('adds only the documented bidirectional DNS actions', () => {
    const result = getAwsActions(['vpcIpamDiscovery', 'dnsRoute53Bidirectional']);
    assert.equal(result.length, 43);
    assert.equal(result.length, new Set(result).size, 'should have no duplicates');
  });

  it('adds only the Resolver statement for cloud forwarding discovery', () => {
    const result = getAwsActions(['vpcIpamDiscovery', 'cloudForwardingDiscovery']);
    assert.equal(result.length, 36);
    assert.equal(result.length, new Set(result).size, 'should have no duplicates');
  });

  it('returns sorted array', () => {
    const result = getAwsActions(['ec2Networking', 'vpcIpamDiscovery']);
    for (let i = 1; i < result.length; i++) {
      assert.ok(result[i] >= result[i - 1], `${result[i]} should come after ${result[i - 1]}`);
    }
  });

  it('selecting all features produces deduplicated superset', () => {
    const allIds = Object.keys(AWS_FEATURES);
    const result = getAwsActions(allIds);
    assert.equal(result.length, new Set(result).size, 'should have no duplicates');
    assert.ok(result.length > 0, 'should have some actions');
  });
});

// --- generateAwsPolicy ---

describe('generateAwsPolicy', () => {
  it('matches the Infoblox least-privilege policy snapshot exactly', () => {
    const expected = JSON.parse(
      readFileSync(
        new URL('./fixtures/aws-read-only-policy.json', import.meta.url),
        'utf8'
      )
    );

    assert.deepStrictEqual(
      JSON.parse(generateAwsPolicy(AWS_READ_FEATURE_IDS)),
      expected
    );
  });

  it('produces valid JSON for the policy shown and downloaded by the UI', () => {
    const policyOutput = buildAnnotatedAwsPolicy(['vpcIpamDiscovery']);
    const parsed = JSON.parse(policyOutput);

    assert.equal(parsed.Statement.length, 3);
  });

  it('renders the configured trust policy for a Multi-Account-only selection', () => {
    const policyOutput = buildAnnotatedAwsPolicy(['multiAccount']);
    const parsed = JSON.parse(policyOutput);

    assert.equal(parsed.Version, '2012-10-17');
    assert.equal(parsed.Statement[0].Principal.AWS, 'arn:aws:iam::902917483333:root');
    assert.equal(parsed.Statement[0].Action, 'sts:AssumeRole');
    assert.deepStrictEqual(parsed.Statement[0].Condition, {
      StringEquals: { 'sts:ExternalId': '<YOUR_EXTERNAL_ID>' }
    });
  });

  it('preserves the legacy permissions-only output byte for byte', () => {
    const selectedIds = ['vpcIpamDiscovery'];
    assert.equal(buildAnnotatedAwsPolicy(selectedIds), generateAwsPolicy(selectedIds));
  });

  it('points each guide step to the Policy tab document it needs', () => {
    const mixedIds = Object.keys(AWS_FEATURES);
    const names = JSON.parse(buildAnnotatedAwsPolicy(mixedIds)).documents.map(entry => entry.name);
    const mixed = generateAwsGuide(mixedIds).split('\n');
    const pasteStep = mixed.find(step => step.includes('JSON tab'));
    const trustStep = mixed.find(step => step.includes('Require external ID'));
    assert.deepStrictEqual(names, ['Permissions Policy', 'Trust Policy']);
    assert.ok(pasteStep.includes(`"${names[0]}"`) && !pasteStep.includes(names[1]));
    assert.ok(trustStep.includes(`"${names[1]}"`) && !trustStep.includes(names[0]));

    // Without Multi-Account the Policy tab is the bare permissions policy.
    const single = generateAwsGuide(['vpcIpamDiscovery']);
    assert.ok(JSON.parse(buildAnnotatedAwsPolicy(['vpcIpamDiscovery'])).Statement);
    assert.ok(single.includes('paste the content of the Policy tab as is'));
    assert.ok(single.includes('"Another AWS account"') && single.includes('"Require external ID"'));
    assert.ok(!single.includes('Permissions Policy') && !single.includes('Trust Policy'));

    // Multi-Account alone: the Policy tab is the bare trust policy.
    const multiOnly = generateAwsGuide(['multiAccount']);
    assert.equal(JSON.parse(buildAnnotatedAwsPolicy(['multiAccount'])).Statement[0].Action, 'sts:AssumeRole');
    assert.ok(multiOnly.includes('trust policy shown in the Policy tab'));
    assert.ok(!multiOnly.includes('Permissions Policy') && !multiOnly.includes('"document"'));
  });

  it('represents mixed permissions and trust policies as separate typed documents', () => {
    const selectedIds = ['vpcIpamDiscovery', 'multiAccount'];
    const parsed = JSON.parse(buildAnnotatedAwsPolicy(selectedIds));

    assert.equal(parsed.kind, 'aws-iam-policy-document-collection');
    assert.equal(
      parsed.deployment,
      'Deploy each documents[].document separately; this collection is not an IAM policy.'
    );

    assert.deepStrictEqual(
      parsed.documents.map(({ name, type }) => ({ name, type })),
      [
        { name: 'Permissions Policy', type: 'permissions' },
        { name: 'Trust Policy', type: 'trust' }
      ]
    );
    assert.deepStrictEqual(parsed.documents[0].document, JSON.parse(generateAwsPolicy(selectedIds)));
    assert.deepStrictEqual(parsed.documents[1], {
      name: AWS_FEATURES.multiAccount.policies[0].name,
      type: AWS_FEATURES.multiAccount.policies[0].type,
      document: AWS_FEATURES.multiAccount.policies[0].document
    });
  });

  it('uses the rendered mixed collection as the single copy and download source', () => {
    const expected = buildAnnotatedAwsPolicy(['vpcIpamDiscovery', 'multiAccount']);
    const panels = Object.fromEntries(
      ['panel-policy', 'panel-cli', 'panel-terraform', 'panel-guide'].map(id => [id, {
        hidden: id !== 'panel-policy',
        _html: '',
        textContent: '',
        set innerHTML(value) {
          this._html = value;
          this.textContent = value
            .replace(/<[^>]+>/g, '')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&');
        },
        get innerHTML() { return this._html; },
        querySelector() { return null; }
      }])
    );
    const previousDocument = globalThis.document;
    const previousWindow = globalThis.window;
    globalThis.document = {
      getElementById: id => panels[id] ?? null,
      querySelector: selector => {
        if (selector === '.output__panel:not([hidden])') return panels['panel-policy'];
        if (selector === '.output__tab--active') {
          return { getAttribute: name => name === 'aria-controls' ? 'panel-policy' : null };
        }
        return null;
      },
      querySelectorAll: () => []
    };
    globalThis.window = {};

    try {
      renderOutput('aws', { vpcIpamDiscovery: true, multiAccount: true });
      assert.deepStrictEqual(getActiveTabArtifact('aws'), {
        content: expected,
        filename: 'aws-policy.json'
      });
      assert.match(panels['panel-policy'].innerHTML, /aws-iam-policy-document-collection/);
      assert.match(panels['panel-policy'].innerHTML, /Deploy each documents\[\]\.document separately/);
    } finally {
      globalThis.document = previousDocument;
      globalThis.window = previousWindow;
    }
  });

  it('returns empty output when no selected feature supplies a policy document', () => {
    assert.equal(buildAnnotatedAwsPolicy([]), '');
    assert.equal(buildAnnotatedAwsPolicy(['unknownFeature']), '');
  });

  it('is deterministic and does not mutate catalog trust policies', () => {
    const before = structuredClone(AWS_FEATURES.multiAccount.policies);
    const first = buildAnnotatedAwsPolicy(['vpcIpamDiscovery', 'multiAccount']);
    const second = buildAnnotatedAwsPolicy(['vpcIpamDiscovery', 'multiAccount']);

    assert.equal(second, first);
    assert.deepStrictEqual(AWS_FEATURES.multiAccount.policies, before);
  });

  it('emits the documented 68-action read-only policy as 10 named statements', () => {
    const parsed = JSON.parse(generateAwsPolicy(AWS_READ_FEATURE_IDS));
    const actions = parsed.Statement.flatMap(statement => statement.Action);

    assert.equal(parsed.Statement.length, 10);
    assert.equal(actions.length, 68);
    assert.equal(new Set(actions).size, 68);
    assert.deepStrictEqual(
      parsed.Statement.map(statement => statement.Sid),
      [
        'S3BucketMetadataReadOnly',
        'VPCSubnetRouteReadOnly',
        'IPAMReadOnly',
        'SecurityGroupReadOnly',
        'StorageVolumeReadOnly',
        'LoadBalancerReadOnly',
        'DirectConnectReadOnly',
        'CloudWatchReadOnly',
        'Route53ReadOnly',
        'Route53ResolverReadOnly'
      ]
    );
    assert.ok(parsed.Statement.every(statement => statement.Resource === '*'));
  });

  it('returns valid JSON with correct IAM structure for vpcIpamDiscovery', () => {
    const json = generateAwsPolicy(['vpcIpamDiscovery']);
    const parsed = JSON.parse(json);
    assert.equal(parsed.Version, '2012-10-17');
    assert.ok(Array.isArray(parsed.Statement), 'Statement should be an array');
    assert.equal(parsed.Statement.length, 3);
    assert.ok(parsed.Statement.every(statement => statement.Effect === 'Allow'));
    assert.ok(parsed.Statement.every(statement => statement.Resource === '*'));
  });

  it('includes Sid field in statement', () => {
    const json = generateAwsPolicy(['vpcIpamDiscovery']);
    const parsed = JSON.parse(json);
    assert.ok(parsed.Statement[0].Sid, 'Statement should have Sid');
  });

  it('deduplicates actions in policy output', () => {
    const json = generateAwsPolicy(['vpcIpamDiscovery', 'dnsRoute53Bidirectional']);
    const parsed = JSON.parse(json);
    const actions = parsed.Statement.flatMap(statement => statement.Action);
    assert.equal(parsed.Statement.length, 5);
    assert.equal(actions.length, 43);
    assert.equal(new Set(actions).size, 43);
  });

  it('never emits a policy with an empty Action list', () => {
    assert.equal(generateAwsPolicy([]), '');
    assert.equal(generateAwsPolicy(['multiAccount']), '');

    for (const id of Object.keys(AWS_FEATURES)) {
      const json = generateAwsPolicy([id]);
      if (json === '') continue;
      for (const statement of JSON.parse(json).Statement) {
        assert.ok(statement.Action.length > 0, `${id}: empty Action in ${statement.Sid}`);
      }
    }
  });

  it('keeps the documented statement names and order for a partial selection', () => {
    const json = generateAwsPolicy(['vpcIpamDiscovery']);
    const parsed = JSON.parse(json);
    assert.deepStrictEqual(
      parsed.Statement.map(statement => statement.Sid),
      ['VPCSubnetRouteReadOnly', 'IPAMReadOnly', 'DirectConnectReadOnly']
    );
  });

  it('uses the documented wildcard resource for S3 metadata reads', () => {
    const json = generateAwsPolicy(['s3BucketVisibility']);
    const parsed = JSON.parse(json);
    const s3Statement = parsed.Statement.find(
      statement => statement.Sid === 'S3BucketMetadataReadOnly'
    );

    assert.equal(parsed.Statement.length, 3);
    assert.equal(s3Statement.Action.length, 7);
    assert.equal(s3Statement.Resource, '*');
  });

  it('mixed read-only features produce one policy with only their statements', () => {
    const json = generateAwsPolicy(['vpcIpamDiscovery', 's3BucketVisibility']);
    const parsed = JSON.parse(json);
    assert.equal(parsed.Statement.length, 5);
    assert.equal(parsed.Statement.flatMap(statement => statement.Action).length, 41);
  });
});

// --- generateAwsTerraform ---

describe('generateAwsCli', () => {
  it('contains create-policy and attach-role-policy for standard features', () => {
    const cli = generateAwsCli(['vpcIpamDiscovery']);
    assert.ok(cli.includes('aws iam create-policy'));
    assert.ok(cli.includes('aws iam attach-role-policy'));
    assert.ok(cli.includes('infoblox-uddi-policy.json'));
  });

  it('creates the role and trust policy for a single-feature selection', () => {
    const cli = generateAwsCli(['s3BucketVisibility']);
    assert.ok(cli.includes('aws iam create-role'));
    assert.ok(cli.includes('--role-name "infoblox_discovery"'));
    assert.ok(cli.includes("POLICY_ARN=$(aws iam create-policy"));
    assert.ok(cli.includes('--policy-arn "$POLICY_ARN"'));
    assert.ok(!cli.includes('<ACCOUNT_ID>'));
    assert.ok(cli.includes('"sts:ExternalId": "<YOUR_EXTERNAL_ID>"'));
    assert.ok(!cli.includes('ForAnyValue'));
    assert.ok(!cli.includes('AWSOrganizationsReadOnlyAccess'));
  });

  it('runs create-policy, then create-role, then attach-role-policy', () => {
    for (const ids of [['vpcIpamDiscovery'], Object.keys(AWS_FEATURES)]) {
      const cli = generateAwsCli(ids);
      const createPolicy = cli.indexOf('aws iam create-policy');
      const createRole = cli.indexOf('aws iam create-role');
      const attach = cli.indexOf('aws iam attach-role-policy');
      assert.ok(createPolicy !== -1 && createPolicy < createRole && createRole < attach);
    }
  });

  it('uses the mandatory role name in every command and no role placeholder', () => {
    const cli = generateAwsCli(Object.keys(AWS_FEATURES));
    const roleNames = [...cli.matchAll(/--role-name "([^"]+)"/g)].map(match => match[1]);
    assert.deepStrictEqual(roleNames, ['infoblox_discovery', 'infoblox_discovery', 'infoblox_discovery']);
    assert.ok(!cli.includes('DISCOVERY_ROLE_NAME'));
  });

  it('offers AWSOrganizationsReadOnlyAccess for the parent account only as a commented-out opt-in', () => {
    const cli = generateAwsCli(['multiAccount']);
    assert.ok(cli.includes('aws iam create-role'));
    assert.ok(cli.includes('902917483333'));
    assert.ok(cli.includes('sts:ExternalId'));
    assert.ok(cli.includes('every AWS account'));
    assert.match(cli, /# Optional, parent \(management\) account only: uncomment if/);
    assert.ok(cli.includes('#   --policy-arn "arn:aws:iam::aws:policy/AWSOrganizationsReadOnlyAccess"'));
    assert.ok(!cli.includes('InfobloxUDDI-Discovery'), 'no permissions policy without a capability');
  });

  it('does not activate the Organizations attachment by default', () => {
    for (const ids of [['multiAccount'], Object.keys(AWS_FEATURES)]) {
      const activeCli = generateAwsCli(ids).split('\n').filter(line => !line.startsWith('#')).join('\n');
      assert.ok(!activeCli.includes('AWSOrganizationsReadOnlyAccess'));
      assert.equal(activeCli.split('aws iam attach-role-policy').length - 1, getAwsActions(ids).length > 0 ? 1 : 0);

      const tf = generateAwsTerraform(ids);
      assert.match(tf, /variable "infoblox_parent_account" \{[^}]*default     = false\n\}/);
      const attachment = tf.slice(tf.indexOf('"infoblox_uddi_organizations_read_only"'));
      assert.ok(attachment.includes('count      = var.infoblox_parent_account ? 1 : 0'));
      assert.equal(tf.split('AWSOrganizationsReadOnlyAccess').length - 1, 1);
    }
  });

  it('runs in a strict-mode subshell so a failed step stops the script but not the terminal', () => {
    for (const ids of [['s3BucketVisibility'], ['multiAccount'], Object.keys(AWS_FEATURES)]) {
      const cli = generateAwsCli(ids);
      const lines = cli.split('\n');
      const active = lines.filter(line => line.trim() !== '' && !line.startsWith('#'));
      assert.deepStrictEqual(active.slice(0, 2), ['(', 'set -euo pipefail']);
      assert.equal(lines.at(-1), ')');
      assert.ok(lines[lines.indexOf('(') - 1].startsWith('# Runs in a subshell'));
      assert.match(cli, /# If the role already exists, check that its trust policy matches[^\n]*\n(?:[^\n]*\n)*?aws iam create-role/);
    }
  });

  it('returns nothing for an empty selection', () => {
    assert.equal(generateAwsCli([]), '');
    assert.equal(generateAwsTerraform([]), '');
    assert.equal(generateAwsGuide([]), '');
  });
});

describe('generateAwsTerraform', () => {
  it('contains the complete documented read-only policy with matching statement IDs', () => {
    const tf = generateAwsTerraform(AWS_READ_FEATURE_IDS);

    for (const statement of AWS_READ_ONLY_POLICY_STATEMENTS) {
      assert.ok(tf.includes(statement.Sid), `missing Terraform statement ${statement.Sid}`);
      for (const action of statement.Action) {
        assert.ok(tf.includes(`"${action}"`), `missing Terraform action ${action}`);
      }
    }
    assert.ok(!tf.includes('arn:aws:s3:::*'));
  });

  it('contains aws_iam_policy resource for standard features', () => {
    const tf = generateAwsTerraform(['vpcIpamDiscovery']);
    assert.ok(tf.includes('resource "aws_iam_policy"'), 'should contain aws_iam_policy resource');
  });

  it('declares every variable it references', () => {
    for (const ids of [['s3BucketVisibility'], ['multiAccount'], Object.keys(AWS_FEATURES)]) {
      const tf = generateAwsTerraform(ids);
      const used = new Set([...tf.matchAll(/\bvar\.(\w+)/g)].map(match => match[1]));
      assert.ok(used.has('infoblox_external_id'));
      for (const name of used) {
        assert.ok(tf.includes(`variable "${name}" {`), `undeclared variable ${name}`);
      }
    }
  });

  it('creates the role, trust policy and attachment for a single-feature selection', () => {
    const tf = generateAwsTerraform(['s3BucketVisibility']);
    assert.ok(tf.includes('resource "aws_iam_role" "infoblox_uddi_discovery_role"'));
    assert.ok(tf.includes('name = "infoblox_discovery"'));
    assert.ok(tf.includes('arn:aws:iam::902917483333:root'));
    assert.ok(tf.includes('"sts:ExternalId" = var.infoblox_external_id'));
    assert.ok(!tf.includes('ForAnyValue'));
    assert.ok(tf.includes('policy_arn = aws_iam_policy.infoblox_uddi_discovery.arn'));
    assert.ok(!tf.includes('AWSOrganizationsReadOnlyAccess'));
  });

  it('attaches AWSOrganizationsReadOnlyAccess only in the parent account for multiAccount', () => {
    const tf = generateAwsTerraform(['multiAccount']);
    assert.ok(tf.includes('resource "aws_iam_role" "infoblox_uddi_discovery_role"'));
    assert.ok(tf.includes('policy_arn = "arn:aws:iam::aws:policy/AWSOrganizationsReadOnlyAccess"'));
    assert.ok(tf.includes('count      = var.infoblox_parent_account ? 1 : 0'));
    assert.ok(!tf.includes('aws_iam_policy.infoblox_uddi_discovery'), 'no permissions policy without a capability');
  });

  it('contains combined policy for multiple features', () => {
    const tf = generateAwsTerraform(['vpcIpamDiscovery', 'ec2Networking']);
    assert.ok(tf.includes('resource "aws_iam_policy"'), 'should contain aws_iam_policy');
  });

  it('includes multiAccount role AND standard policy when both selected', () => {
    const tf = generateAwsTerraform(['vpcIpamDiscovery', 'multiAccount']);
    assert.ok(tf.includes('resource "aws_iam_policy"'), 'should have policy');
    assert.ok(tf.includes('aws_iam_role'), 'should have role');
    assert.ok(tf.includes('policy_arn = aws_iam_policy.infoblox_uddi_discovery.arn'), 'should attach discovery policy to sub-account role');
  });

  it('uses wildcard resources for the documented S3 metadata statement', () => {
    const tf = generateAwsTerraform(['s3BucketVisibility']);
    assert.ok(tf.includes('S3BucketMetadataReadOnly'));
    assert.ok(tf.includes('Resource = "*"'));
    assert.ok(!tf.includes('arn:aws:s3:::*'));
  });
});

// --- generateAwsGuide ---

describe('generateAwsGuide', () => {
  it('tells Asset Insights users to exclude exactly the asset types the policy does not grant', () => {
    const excluded = ids => {
      const steps = generateAwsGuide(ids).split('\n').filter(step => step.includes('"Excluded Asset Types"'));
      assert.ok(steps.length <= 1);
      return steps.length === 0 ? null : steps[0].split('does not grant: ')[1].replace(/\.$/, '').split(', ');
    };

    const s3Only = excluded(['s3BucketVisibility']);
    assert.ok(s3Only.includes('Network Interfaces'));
    assert.ok(s3Only.includes('Instances'));
    assert.ok(!s3Only.some(asset => asset.startsWith('S3 ')));

    const ec2Only = excluded(['ec2Networking']);
    assert.ok(!ec2Only.includes('Network Interfaces'));
    assert.ok(ec2Only.includes('VPC'));
    assert.ok(ec2Only.includes('S3 Bucket Policies'));

    const s3AndForwarding = excluded(['s3BucketVisibility', 'cloudForwardingFull']);
    assert.ok(s3AndForwarding.includes('Subnet'), 'Subnet needs ec2:DescribeRouteTables for route associations');
    assert.ok(!s3Only.includes('VPC Endpoints'), 'the wizard offers no VPC Endpoints choice');
    assert.ok(!s3AndForwarding.includes('Network Interfaces'));
    assert.ok(s3AndForwarding.includes('VPC'));

    assert.ok(excluded(['vpcIpamDiscovery', 'multiAccount']).includes('S3 Buckets'));
    assert.equal(excluded(AWS_READ_FEATURE_IDS), null);
    assert.equal(excluded(['vpcIpamDiscovery', 'ec2Networking', 's3BucketVisibility']), null);
    assert.equal(excluded(['dnsRoute53ReadOnly']), null);
    assert.equal(excluded(['multiAccount']), null);
  });

  it('returns numbered steps for standard features', () => {
    const guide = generateAwsGuide(['vpcIpamDiscovery']);
    assert.ok(guide.includes('1.'), 'should have step 1');
    assert.ok(guide.includes('IAM'), 'should mention IAM');
    assert.ok(guide.length > 50, 'guide should be substantive');
  });

  it('names the mandatory role and asks to confirm the principal for a single feature', () => {
    const guide = generateAwsGuide(['vpcIpamDiscovery']);
    assert.ok(guide.includes('"infoblox_discovery"'));
    assert.ok(guide.includes('mandatory and case-sensitive'));
    assert.ok(guide.includes('902917483333; confirm it in the Portal'));
    assert.ok(!guide.includes('AWSOrganizationsReadOnlyAccess'));
  });

  it('defaults to entering every account role ARN and marks Organizations access optional for Multi-Account alone', () => {
    const guide = generateAwsGuide(['multiAccount']);
    assert.ok(guide.includes('"infoblox_discovery"'));
    assert.ok(guide.includes('External ID'));
    assert.ok(guide.includes('Repeat the steps above in every AWS account'));
    assert.ok(guide.includes('Configure every account role ARN'));
    const organizationsSteps = guide.split('\n').filter(step => step.includes('AWSOrganizationsReadOnlyAccess'));
    assert.equal(organizationsSteps.length, 1);
    assert.match(organizationsSteps[0], /^\d+\. Optional, parent \(management\) account only: .*automatically/);
    assert.ok(organizationsSteps[0].includes('"Auto-Discover Multiple"'));
    // The delegation policy is needed only when discovery runs from a member account.
    const delegationSentences = organizationsSteps[0].split(/(?<=\.) /).filter(sentence => /delegation/.test(sentence));
    assert.equal(delegationSentences.length, 1);
    assert.match(delegationSentences[0], /^Only if the account you discover from is a member account, not the AWS management account:/);
    assert.match(organizationsSteps[0], /"AWSOrganizationsReadOnlyAccess" to the role in the parent account\. Only if/);
    assert.ok(guide.includes('This selection only sets up the role trust in each account; discovery still needs the permissions policy'));
    assert.ok(!guide.includes('"InfobloxUDDI-Discovery"'), 'no policy was generated, so none is named');
  });

  it('numbers steps consecutively and creates the role once with all features', () => {
    const lines = generateAwsGuide(Object.keys(AWS_FEATURES)).split('\n');
    assert.deepStrictEqual(lines.map(line => Number.parseInt(line, 10)), lines.map((_, index) => index + 1));
    assert.equal(lines.filter(line => line.includes('an IAM role named')).length, 1);
    assert.equal(lines.filter(line => line.includes('Require external ID')).length, 1);
    assert.equal(lines.filter(line => line.includes('Attach the "InfobloxUDDI-Discovery"')).length, 1);
  });
});
