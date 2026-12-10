/**
 * Tests for GCP data module generator functions.
 *
 * Covers: getGcpRoles, getGcpCustomPermissions, generateGcpPolicy,
 *         generateGcpTerraform, generateGcpGuide
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GCP_FEATURES,
  getGcpRoles,
  getGcpCustomPermissions,
  generateGcpPolicy,
  generateGcpTerraform,
  generateGcpGuide
} from '../js/data/gcp.js';
import { buildGcpPolicySummary, buildAnnotatedGcpCli } from '../js/output.js';

const ALL_IDS = Object.keys(GCP_FEATURES);
const SELECTIONS = [
  ALL_IDS,
  ALL_IDS.filter(id => id !== 'multiProjectOrg'),
  ['multiProjectOrg'],
  ['multiProjectOrg', 'assetDiscovery'],
  ['storageBuckets'],
  ['dnsReadWrite']
];

/** Permissions inside every custom role block of a Terraform string. */
function terraformPermissions(terraform) {
  const perms = [];
  for (const block of terraform.matchAll(/permissions = \[([^\]]*)\]/g)) {
    perms.push(...[...block[1].matchAll(/"([^"]+)"/g)].map(m => m[1]));
  }
  return perms.sort();
}

/** Permissions of every `gcloud iam roles create` command in a CLI string. */
function gcloudPermissions(cli) {
  const perms = [];
  for (const m of cli.matchAll(/--permissions="([^"]+)"/g)) {
    perms.push(...m[1].split(','));
  }
  return perms.sort();
}

// --- getGcpRoles ---

describe('getGcpRoles', () => {
  it('returns empty array for empty input', () => {
    const result = getGcpRoles([]);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for assetDiscovery (custom perms only)', () => {
    const result = getGcpRoles(['assetDiscovery']);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for dnsReadOnly (custom perms only)', () => {
    const result = getGcpRoles(['dnsReadOnly']);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for dnsReadWrite (custom perms only)', () => {
    const result = getGcpRoles(['dnsReadWrite']);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for cloudForwardingInbound (custom perms only)', () => {
    const result = getGcpRoles(['cloudForwardingInbound']);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty for assetDiscovery + dnsReadOnly (all custom)', () => {
    const result = getGcpRoles(['assetDiscovery', 'dnsReadOnly']);
    assert.deepStrictEqual(result, []);
  });

  it('returns 2 organization-level roles for multiProjectOrg', () => {
    const result = getGcpRoles(['multiProjectOrg']);
    assert.equal(result.length, 2);
    const scopes = result.map(r => r.scope).sort();
    assert.deepStrictEqual(scopes, ['organization', 'organization']);
  });

  it('returns only 2 roles for all features combined (multiProjectOrg only)', () => {
    const allIds = Object.keys(GCP_FEATURES);
    const result = getGcpRoles(allIds);
    assert.equal(result.length, 2);
    const roleNames = result.map(r => r.role).sort();
    assert.deepStrictEqual(roleNames, [
      'roles/resourcemanager.folderViewer',
      'roles/resourcemanager.organizationViewer'
    ]);
  });
});

// --- getGcpCustomPermissions ---

describe('getGcpCustomPermissions', () => {
  it('returns empty array for empty input', () => {
    const result = getGcpCustomPermissions([]);
    assert.deepStrictEqual(result, []);
  });

  it('returns exactly 2 permissions for storageBuckets (no object listing)', () => {
    const result = getGcpCustomPermissions(['storageBuckets']);
    assert.deepStrictEqual(result, ['storage.buckets.getIamPolicy', 'storage.buckets.list']);
    assert.ok(!getGcpCustomPermissions(ALL_IDS).includes('storage.objects.list'));
  });

  it('returns exactly 10 permissions for cloudForwardingInbound', () => {
    const result = getGcpCustomPermissions(['cloudForwardingInbound']);
    assert.equal(result.length, 10);
  });

  it('returns exactly 16 permissions for cloudForwardingOutbound', () => {
    const result = getGcpCustomPermissions(['cloudForwardingOutbound']);
    assert.equal(result.length, 16);
  });

  it('returns exactly 23 unique permissions for inbound + outbound combined', () => {
    const result = getGcpCustomPermissions(['cloudForwardingInbound', 'cloudForwardingOutbound']);
    assert.equal(result.length, 23);
  });

  it('grants dns.changes.create with every record set write permission', () => {
    for (const [id, feature] of Object.entries(GCP_FEATURES)) {
      const writes = feature.customPermissions.some(p => /^dns\.resourceRecordSets\.(create|update|delete)$/.test(p));
      if (!writes) continue;
      assert.ok(feature.customPermissions.includes('dns.changes.create'), id);
      assert.match(feature.rationale['dns.changes.create'], /Google requires/, id);
    }
  });

  it('returns exactly 27 permissions for assetDiscovery', () => {
    const result = getGcpCustomPermissions(['assetDiscovery']);
    assert.equal(result.length, 27);
  });

  it('returns exactly 13 permissions for internalRanges', () => {
    const result = getGcpCustomPermissions(['internalRanges']);
    assert.equal(result.length, 13);
  });

  it('returns exactly 9 permissions for dnsReadOnly, including inbound discovery', () => {
    const result = getGcpCustomPermissions(['dnsReadOnly']);
    assert.equal(result.length, 9);
    assert.ok(result.includes('dns.policies.get'));
    assert.ok(result.includes('dns.policies.list'));
    assert.ok(result.includes('dns.managedZones.get'));
    assert.ok(result.includes('dns.resourceRecordSets.list'));
  });

  it('returns exactly 19 permissions for dnsReadWrite', () => {
    const result = getGcpCustomPermissions(['dnsReadWrite']);
    assert.equal(result.length, 19);
    assert.ok(result.includes('dns.managedZones.create'));
    assert.ok(result.includes('dns.resourceRecordSets.delete'));
  });

  it('returns exactly 4 permissions for monitoringStats', () => {
    const result = getGcpCustomPermissions(['monitoringStats']);
    assert.equal(result.length, 4);
    assert.ok(result.includes('monitoring.timeSeries.list'));
    assert.ok(result.includes('monitoring.alertPolicies.list'));
  });

  it('dnsReadWrite can submit record set changes and binds no DNS policy', () => {
    const result = getGcpCustomPermissions(['dnsReadWrite']);
    for (const perm of ['dns.changes.create', 'dns.changes.get', 'dns.changes.list']) {
      assert.ok(result.includes(perm), `dnsReadWrite should include ${perm}`);
    }
    assert.ok(!result.includes('dns.networks.bindPrivateDNSPolicy'));
  });

  it('every permission has a rationale and every rationale a permission or role', () => {
    for (const [id, feature] of Object.entries(GCP_FEATURES)) {
      const expected = [...feature.customPermissions, ...feature.predefinedRoles.map(r => r.role)].sort();
      assert.deepStrictEqual(Object.keys(feature.rationale).sort(), expected, id);
    }
  });

  it('monitoringStats feature exists in GCP_FEATURES', () => {
    assert.ok(GCP_FEATURES.monitoringStats, 'monitoringStats should exist');
    assert.equal(GCP_FEATURES.monitoringStats.product, 'assetInsight');
  });

  it('dnsReadWrite permissions include all dnsReadOnly permissions plus write actions', () => {
    const readOnly = getGcpCustomPermissions(['dnsReadOnly']);
    const readWrite = getGcpCustomPermissions(['dnsReadWrite']);
    for (const perm of readOnly) {
      assert.ok(readWrite.includes(perm), `dnsReadWrite should include ${perm} from dnsReadOnly`);
    }
    assert.ok(readWrite.length > readOnly.length, 'dnsReadWrite should have more permissions than dnsReadOnly');
  });

  it('returns sorted permissions', () => {
    const result = getGcpCustomPermissions(['cloudForwardingInbound']);
    const sorted = [...result].sort();
    assert.deepStrictEqual(result, sorted);
  });
});

// --- generateGcpPolicy ---

describe('generateGcpPolicy', () => {
  it('returns empty string for empty input', () => {
    const result = generateGcpPolicy([]);
    assert.equal(result, '');
  });

  it('includes gcloud iam roles create for dnsReadOnly custom permissions', () => {
    const result = generateGcpPolicy(['dnsReadOnly']);
    assert.ok(result.includes('gcloud iam roles create'));
    assert.ok(result.includes('dns.managedZones.get'));
  });

  it('includes gcloud iam roles create for storageBuckets custom permissions', () => {
    const result = generateGcpPolicy(['storageBuckets']);
    assert.ok(result.includes('gcloud iam roles create'));
    assert.ok(result.includes('storage.buckets.list'));
  });

  it('generates only custom role commands for assetDiscovery (no predefined)', () => {
    const result = generateGcpPolicy(['assetDiscovery']);
    assert.ok(result.includes('gcloud iam roles create'));
    assert.ok(result.includes('compute.instances.list'));
    // Should not contain predefined compute roles
    assert.ok(!result.includes('roles/compute.viewer'));
    assert.ok(!result.includes('roles/compute.networkViewer'));
  });

  it('binds both roles at organization level for multiProjectOrg, folder only as a comment', () => {
    const result = generateGcpPolicy(['multiProjectOrg']);
    assert.equal(result.split('\ngcloud organizations add-iam-policy-binding').length - 1, 2);
    assert.ok(!result.includes('\ngcloud resource-manager folders'));
    assert.match(result, /\n#   gcloud resource-manager folders add-iam-policy-binding/);
  });

  it('includes predefined role binding only for multiProjectOrg', () => {
    const result = generateGcpPolicy(['multiProjectOrg']);
    assert.ok(result.includes('roles/resourcemanager.organizationViewer'));
    assert.ok(result.includes('roles/resourcemanager.folderViewer'));
  });
});

// --- generateGcpTerraform ---

describe('generateGcpTerraform', () => {
  it('returns empty string for empty input', () => {
    const result = generateGcpTerraform([]);
    assert.equal(result, '');
  });

  it('generates custom role terraform for dnsReadOnly (no predefined role)', () => {
    const result = generateGcpTerraform(['dnsReadOnly']);
    assert.ok(result.includes('google_project_iam_custom_role'));
    assert.ok(result.includes('google_project_iam_member'));
    assert.ok(!result.includes('roles/dns.reader'));
  });

  it('generates custom role terraform for assetDiscovery (no predefined roles)', () => {
    const result = generateGcpTerraform(['assetDiscovery']);
    assert.ok(result.includes('google_project_iam_custom_role'));
    assert.ok(!result.includes('roles/compute.viewer'));
    assert.ok(!result.includes('roles/compute.networkViewer'));
  });

  it('includes google_project_iam_custom_role for custom permissions', () => {
    const result = generateGcpTerraform(['storageBuckets']);
    assert.ok(result.includes('google_project_iam_custom_role'));
    assert.ok(result.includes('google_project_iam_member'));
  });

  it('includes google_organization_iam_member for multiProjectOrg', () => {
    const result = generateGcpTerraform(['multiProjectOrg']);
    assert.ok(result.includes('google_organization_iam_member'));
    assert.ok(!result.includes('resource "google_folder_iam_member"'));
    assert.ok(!result.includes('folder_id'));
    assert.match(result, /\n# \(google_folder_iam_member /);
    assert.ok(!result.includes('google_project_iam_custom_role'));
  });

  it('declares a variable block for every var.x it references', () => {
    for (const ids of SELECTIONS) {
      const result = generateGcpTerraform(ids);
      const used = new Set([...result.matchAll(/var\.([a-z_]+)/g)].map(m => m[1]));
      const declared = new Set([...result.matchAll(/^variable "([a-z_]+)"/gm)].map(m => m[1]));
      assert.ok(used.size > 0);
      assert.deepStrictEqual([...used].sort(), [...declared].sort(), ids.join(','));
    }
  });

  it('references only resources it defines', () => {
    for (const ids of SELECTIONS) {
      const result = generateGcpTerraform(ids);
      const defined = new Set([...result.matchAll(/^resource "([a-z_]+)" "([A-Za-z_]+)"/gm)].map(m => `${m[1]}.${m[2]}`));
      for (const ref of result.matchAll(/= (google_[a-z_]+\.[A-Za-z_]+)\./g)) {
        assert.ok(defined.has(ref[1]), `${ref[1]} is not defined (${ids.join(',')})`);
      }
    }
  });

  it('binds the Infoblox service account from a variable and creates none', () => {
    const result = generateGcpTerraform(ALL_IDS);
    assert.ok(result.includes('serviceAccount:${var.service_account_email}'));
    assert.ok(!result.includes('resource "google_service_account"'));
  });
});

// --- Multi-project / organization scope ---

describe('GCP multiProjectOrg scope', () => {
  // Resource manager permissions of the predefined roles we bind, per level
  const PREDEFINED = {
    'roles/resourcemanager.organizationViewer': ['resourcemanager.organizations.get'],
    'roles/resourcemanager.folderViewer': [
      'resourcemanager.folders.get',
      'resourcemanager.folders.list',
      'resourcemanager.projects.get',
      'resourcemanager.projects.list'
    ]
  };

  it('grants folders.list / projects.list at the level where the asset role is bound', () => {
    for (const ids of SELECTIONS.filter(s => s.includes('multiProjectOrg'))) {
      const listing = getGcpRoles(ids).find(r => PREDEFINED[r.role].includes('resourcemanager.projects.list'));
      assert.ok(PREDEFINED[listing.role].includes('resourcemanager.folders.list'));
      const summary = JSON.parse(buildGcpPolicySummary(ids));
      for (const customRole of summary.customRoles) {
        assert.equal(listing.scope, customRole.scope, ids.join(','));
      }
      // Same target in the rendered output: every binding is on the organization
      const cli = generateGcpPolicy(ids);
      const targets = [...cli.matchAll(/^gcloud (.+) add-iam-policy-binding (\S+)/gm)].map(m => m[1] + ' ' + m[2]);
      assert.deepStrictEqual([...new Set(targets)], ['organizations "${ORGANIZATION_ID}"'], ids.join(','));
      const terraform = generateGcpTerraform(ids);
      const members = [...terraform.matchAll(/^resource "(google_\w+_iam_member)"/gm)].map(m => m[1]);
      assert.deepStrictEqual([...new Set(members)], ['google_organization_iam_member'], ids.join(','));
      assert.ok(generateGcpGuide(ids).includes('To limit discovery to one folder'));
    }
  });

  it('puts the discovery permissions in an organization role bound at organization level', () => {
    const ids = ['multiProjectOrg', 'assetDiscovery', 'dnsReadOnly'];
    // resourcemanager.projects.get comes with folderViewer at the same level
    const expected = getGcpCustomPermissions(['assetDiscovery', 'dnsReadOnly'])
      .filter(p => p !== 'resourcemanager.projects.get');

    const terraform = generateGcpTerraform(ids);
    assert.deepStrictEqual(terraformPermissions(terraform), expected);
    assert.ok(terraform.includes('resource "google_organization_iam_custom_role"'));
    assert.ok(!terraform.includes('google_project_iam_custom_role'));
    assert.ok(!terraform.includes('google_project_iam_member'));
    assert.match(terraform, /resource "google_organization_iam_member" "infoblox_uddi_org_custom" \{\n  org_id = var\.organization_id\n  role   = google_organization_iam_custom_role\.infoblox_uddi_org_custom\.id/);

    const cli = generateGcpPolicy(ids);
    assert.deepStrictEqual(gcloudPermissions(cli), expected);
    assert.ok(cli.includes('--organization="${ORGANIZATION_ID}"'));
    assert.ok(!cli.includes('PROJECT_ID'));
    assert.ok(!cli.includes('gcloud projects add-iam-policy-binding'));
    assert.match(cli, /gcloud organizations add-iam-policy-binding "\$\{ORGANIZATION_ID\}" \\\n  --member="serviceAccount:\$\{SA_EMAIL\}" \\\n  --role="organizations\/\$\{ORGANIZATION_ID\}\/roles\/infobloxUddiOrgCustom"/);

    const guide = generateGcpGuide(ids);
    assert.ok(guide.includes('organization-scoped custom role'));
    assert.ok(guide.includes('compute.instances.list'));
    assert.ok(guide.includes('To limit discovery to one folder'));
  });

  it('keeps the project-level role without multiProjectOrg', () => {
    const ids = ['assetDiscovery', 'dnsReadOnly'];
    const terraform = generateGcpTerraform(ids);
    assert.ok(terraform.includes('resource "google_project_iam_custom_role"'));
    assert.ok(!terraform.includes('organization'));
    const cli = generateGcpPolicy(ids);
    assert.ok(cli.includes('--project="${PROJECT_ID}"'));
    assert.ok(!cli.includes('ORGANIZATION_ID'));
  });

  it('does not repeat a bound predefined role\'s permissions in the custom role at the same level', () => {
    for (const ids of SELECTIONS) {
      const roles = getGcpRoles(ids);
      const summary = buildGcpPolicySummary(ids);
      if (!summary) continue;
      for (const customRole of JSON.parse(summary).customRoles) {
        for (const role of roles.filter(r => r.scope === customRole.scope)) {
          for (const perm of PREDEFINED[role.role]) {
            assert.ok(!customRole.permissions.includes(perm), `${perm} is already in ${role.role}`);
          }
        }
      }
    }
  });

  it('uses the same role ID in gcloud, Terraform and guide', () => {
    for (const ids of [['assetDiscovery'], ['multiProjectOrg', 'assetDiscovery']]) {
      const roleId = generateGcpTerraform(ids).match(/role_id\s+= "([^"]+)"/)[1];
      assert.match(roleId, /^[a-zA-Z0-9_.]{3,64}$/);
      assert.ok(generateGcpPolicy(ids).includes(`gcloud iam roles create ${roleId} `));
      assert.ok(generateGcpPolicy(ids).includes(`/roles/${roleId}"`));
      assert.ok(generateGcpGuide(ids).includes(`"${roleId}"`));
    }
  });
});

// --- Policy summary, badge count and annotated CLI (js/output.js) ---

describe('GCP output consistency', () => {
  it('policy summary, gcloud and Terraform contain the same permissions and count', () => {
    for (const ids of SELECTIONS) {
      const summary = JSON.parse(buildGcpPolicySummary(ids));
      const summaryPerms = summary.customRoles.flatMap(r => r.permissions).sort();
      assert.deepStrictEqual(summaryPerms, terraformPermissions(generateGcpTerraform(ids)), ids.join(','));
      assert.deepStrictEqual(summaryPerms, gcloudPermissions(generateGcpPolicy(ids)), ids.join(','));
      // The badge counts the roles plus the permissions of this custom role;
      // with multiProjectOrg, folderViewer brings resourcemanager.projects.get
      const expected = getGcpCustomPermissions(ids)
        .filter(p => !(ids.includes('multiProjectOrg') && p === 'resourcemanager.projects.get'));
      assert.deepStrictEqual(summaryPerms, expected, ids.join(','));
      assert.equal(summary.predefinedRoles.length, getGcpRoles(ids).length, ids.join(','));
    }
  });

  it('comments each gcloud binding with the rationale of its own role', () => {
    const cli = buildAnnotatedGcpCli(['multiProjectOrg', 'storageBuckets']);
    const orgViewerRationale = GCP_FEATURES.multiProjectOrg.rationale['roles/resourcemanager.organizationViewer'];
    assert.equal(cli.split(orgViewerRationale).length - 1, 1);
    for (const block of cli.split('\n\n')) {
      if (block.includes(orgViewerRationale)) {
        assert.ok(block.includes('--role="roles/resourcemanager.organizationViewer"'));
      }
    }
    assert.ok(cli.includes('# Custom role with combined permissions for selected features\ngcloud iam roles create'));
  });

  it('names the service account before the first binding, own account only as alternative', () => {
    const cli = generateGcpPolicy(ALL_IDS);
    const firstBinding = cli.indexOf('add-iam-policy-binding');
    assert.ok(cli.indexOf('SA_EMAIL') < firstBinding);
    const create = cli.indexOf('gcloud iam service-accounts create');
    assert.ok(create !== -1 && create < firstBinding);
    const createLine = cli.split('\n').find(line => line.includes('gcloud iam service-accounts create'));
    assert.ok(createLine.startsWith('#'), 'own service account is the commented alternative');
    assert.ok(cli.slice(0, create).includes('Alternative'));
  });

  it('is a subshell script in strict mode that assigns every variable it uses', () => {
    for (const ids of SELECTIONS) {
      for (const cli of [generateGcpPolicy(ids), buildAnnotatedGcpCli(ids)]) {
        const lines = cli.split('\n');
        assert.match(lines[0], /^# .*subshell/, ids.join(','));
        assert.deepStrictEqual(lines.slice(1, 3), ['(', 'set -euo pipefail'], ids.join(','));
        assert.equal(lines.at(-1), ')', ids.join(','));
        assert.equal(lines.filter(l => l === '(' || l === ')').length, 2, ids.join(','));
        const code = lines.filter(l => !l.startsWith('#')).join('\n');
        const assigned = [...code.matchAll(/^([A-Z_]+)="[^"]+"$/gm)].map(m => m[1]).sort();
        const used = [...new Set([...code.matchAll(/\$\{([A-Z_]+)\}/g)].map(m => m[1]))].sort();
        assert.deepStrictEqual(assigned, used, ids.join(','));
        assert.ok(code.indexOf('SA_EMAIL="') < code.indexOf('gcloud '), ids.join(','));
        // No bare placeholder word is left as a literal argument
        const commands = code.replace(/^[A-Z_]+="[^"]+"$/gm, '').replace(/\$\{[A-Z_]+\}/g, '');
        assert.doesNotMatch(commands, /\b[A-Z][A-Z_]*_(ID|EMAIL)\b|<[^>]*>/, ids.join(','));
      }
    }
  });
});

// --- generateGcpGuide ---

describe('generateGcpGuide', () => {
  it('returns empty string for empty input', () => {
    const result = generateGcpGuide([]);
    assert.equal(result, '');
  });

  it('grants access to the Infoblox service account, own account as alternative', () => {
    const guide = generateGcpGuide(['dnsReadOnly']);
    assert.ok(guide.includes('Service Account Email'));
    assert.ok(guide.includes('Alternative (static credentials): create your own service account'));
    assert.ok(!guide.includes('Workload Identity'));
  });

  it('enables the Compute Engine API for every feature with compute.* permissions', () => {
    for (const [id, feature] of Object.entries(GCP_FEATURES)) {
      const needsCompute = feature.customPermissions.some(p => p.startsWith('compute.'));
      assert.equal(generateGcpGuide([id]).includes('compute.googleapis.com'), needsCompute, id);
    }
  });

  it('enables the Cloud Resource Manager API for assetDiscovery, in every discovered project', () => {
    const guide = generateGcpGuide(['assetDiscovery']);
    assert.ok(guide.includes('cloudresourcemanager.googleapis.com'));
    assert.ok(guide.includes('every project that Infoblox discovers'));
  });

  it('passes --project to gcloud services enable', () => {
    for (const ids of SELECTIONS) {
      const guide = generateGcpGuide(ids);
      assert.equal(guide.split('gcloud services enable').length - 1, 1, ids.join(','));
      assert.match(guide, /gcloud services enable( \S+\.googleapis\.com)+ --project=PROJECT_ID\./, ids.join(','));
    }
  });

  it('asks for the project to discover, and for the folders/projects with multiProjectOrg', () => {
    const last = ids => generateGcpGuide(ids).split('\n').at(-1);
    assert.ok(last(['dnsReadOnly']).includes('Project ID of the GCP project to discover'));
    assert.ok(!last(['dnsReadOnly']).includes('folders and projects'));
    assert.ok(last(['multiProjectOrg', 'dnsReadOnly']).includes('select the folders and projects to discover'));
    assert.ok(!generateGcpGuide(ALL_IDS).includes('for the service account shown in the portal'));
  });

  it('tells to exclude the asset types an asset inventory selection has no permissions for', () => {
    const excluded = ids => (generateGcpGuide(ids).match(/Manage and exclude ([^:]+):/) || [])[1];
    assert.equal(excluded(['storageBuckets']), 'Kubernetes and Internal Ranges');
    assert.equal(excluded(['monitoringStats']), 'Kubernetes and Internal Ranges');
    assert.equal(excluded(['assetDiscovery']), 'Internal Ranges');
    assert.equal(excluded(['storageBuckets', 'internalRanges']), 'Kubernetes');
    assert.equal(excluded(['assetDiscovery', 'internalRanges']), undefined);
    assert.equal(excluded(['dnsReadOnly']), undefined);
    assert.equal(excluded(['cloudForwardingInbound', 'cloudForwardingOutbound']), undefined);
  });

  it('mentions the custom role in the folder hint only when the selection has one', () => {
    const render = ids => [generateGcpPolicy(ids), generateGcpTerraform(ids), generateGcpGuide(ids)];
    for (const text of render(['multiProjectOrg'])) {
      assert.ok(text.includes('grant roles/resourcemanager.folderViewer on that folder'));
      assert.ok(!text.includes('custom role'));
    }
    for (const text of render(['multiProjectOrg', 'storageBuckets'])) {
      assert.ok(text.includes('grant roles/resourcemanager.folderViewer and the custom role on that folder'));
    }
  });

  it('includes Infoblox Portal configuration step', () => {
    const guide = generateGcpGuide(['dnsReadOnly']);
    assert.ok(guide.toLowerCase().includes('infoblox portal'));
  });

  it('includes numbered steps', () => {
    const guide = generateGcpGuide(['dnsReadOnly']);
    assert.ok(guide.includes('1.'));
    assert.ok(guide.includes('2.'));
  });

  it('includes organization-level instructions for multiProjectOrg', () => {
    const guide = generateGcpGuide(['multiProjectOrg']);
    assert.ok(guide.toLowerCase().includes('organization'));
  });

  it('includes custom role creation steps when custom permissions present', () => {
    const guide = generateGcpGuide(['storageBuckets']);
    assert.ok(guide.toLowerCase().includes('custom role'));
  });

  it('ends with Infoblox Portal step', () => {
    const guide = generateGcpGuide(['assetDiscovery']);
    const lines = guide.trim().split('\n');
    const lastLine = lines[lines.length - 1].toLowerCase();
    assert.ok(lastLine.includes('infoblox portal'));
  });
});
