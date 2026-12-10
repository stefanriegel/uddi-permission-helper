/**
 * Tests for Azure data module generator functions.
 *
 * Covers: getAzureRoles, getAzureCustomRoles, generateAzurePolicy, generateAzureTerraform, generateAzureGuide
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  AZURE_FEATURES,
  getAzureRoles,
  getAzureCustomRoles,
  generateAzurePolicy,
  generateAzureTerraform,
  generateAzureGuide
} from '../js/data/azure.js';

const DISCOVERY_IDS = ['vnetNetworkDiscovery', 'computeDiscovery', 'storageDiscovery', 'azureMonitoringStats'];
const ALL_IDS = Object.keys(AZURE_FEATURES);
const ALL_SINGLE_SUB_IDS = ALL_IDS.filter(id => id !== 'multiSubscription');
const SUBSCRIPTION_SCOPE = '/subscriptions/<SUBSCRIPTION_ID>';
const MANAGEMENT_GROUP_SCOPE = '/providers/Microsoft.Management/managementGroups/<MANAGEMENT_GROUP_ID>';
const MULTI_ONLY_HINT = /only changes the scope of the roles[\s\S]*Select at least one capability/;

// Pastes the script into a shell the way a customer does, with `az` replaced by a
// shell function that logs each call (arguments joined by "|") and fails where told.
function runPasted(script, failOn = 'NEVER', foundSpId = 'found-sp-id') {
  const stub = `exec 2>&1\naz() { echo "AZ|$1|$2|$3|$*" >&2 ; case "$*" in ${failOn}) return 1 ;; esac ; if [ "$3" = list ]; then echo "${foundSpId}" ; fi ; if [ "$3" = create ] && [ "$2" = sp ]; then echo created-sp-id ; fi ; }`;
  return execFileSync('bash', ['-c', `${stub}\n${script}\necho "CALLER_ALIVE status=$?"`], { encoding: 'utf8' });
}

// --- getAzureRoles ---

describe('getAzureRoles', () => {
  it('returns empty array for empty input', () => {
    const result = getAzureRoles([]);
    assert.deepStrictEqual(result, []);
  });

  it('returns no built-in role for discovery features (custom role only)', () => {
    for (const id of DISCOVERY_IDS) {
      assert.deepStrictEqual(getAzureRoles([id]), [], `${id} must not use a built-in role`);
    }
  });

  it('returns Reader role for publicDnsReadOnly', () => {
    const result = getAzureRoles(['publicDnsReadOnly']);
    assert.equal(result.length, 1);
    assert.equal(result[0].name, 'Reader');
    assert.equal(result[0].builtIn, true);
    assert.equal(result[0].scope, 'subscription');
  });

  it('deduplicates Reader across publicDnsReadOnly + privateDns', () => {
    const result = getAzureRoles(['publicDnsReadOnly', 'privateDns']).filter(r => r.name === 'Reader');
    assert.equal(result.length, 1, 'Reader should be deduplicated');
    assert.equal(result[0].name, 'Reader');
  });

  it('returns Reader + DNS Zone Contributor for publicDnsReadWrite', () => {
    const result = getAzureRoles(['publicDnsReadWrite']);
    assert.equal(result.length, 2);
    const names = result.map(r => r.name).sort();
    assert.deepStrictEqual(names, ['DNS Zone Contributor', 'Reader']);
  });

  it('returns empty array for cloudForwardingDiscovery (custom role only)', () => {
    const result = getAzureRoles(['cloudForwardingDiscovery']);
    assert.deepStrictEqual(result, []);
  });

  it('returns empty array for multiSubscription (guidance only)', () => {
    const result = getAzureRoles(['multiSubscription']);
    assert.deepStrictEqual(result, []);
  });

  it('returns all unique built-in roles when all features selected', () => {
    const allIds = Object.keys(AZURE_FEATURES);
    const result = getAzureRoles(allIds);
    const names = result.map(r => r.name).sort();
    assert.deepStrictEqual(names, [
      'DNS Zone Contributor',
      'Private DNS Zone Contributor',
      'Reader'
    ]);
  });
});

// --- getAzureCustomRoles ---

describe('getAzureCustomRoles', () => {
  it('returns empty array for empty input', () => {
    const result = getAzureCustomRoles([]);
    assert.deepStrictEqual(result, []);
  });

  it('returns the documented Cloud Inventory Viewer role for every discovery feature', () => {
    for (const id of DISCOVERY_IDS) {
      const result = getAzureCustomRoles([id]);
      assert.equal(result.length, 1, `${id} should have one custom role`);
      assert.equal(result[0].name, 'Cloud Inventory Viewer - Detailed');
      assert.equal(result[0].permissions.length, 31);
      assert.ok(result[0].permissions.every(p => p.endsWith('/read')), 'discovery role is read-only');
    }
  });

  it('deduplicates Cloud Inventory Viewer across all discovery features', () => {
    const result = getAzureCustomRoles(DISCOVERY_IDS);
    assert.equal(result.length, 1);
  });

  it('gives every custom role its own description', () => {
    const result = getAzureCustomRoles(Object.keys(AZURE_FEATURES));
    const descriptions = result.map(r => r.description);
    assert.ok(descriptions.every(d => typeof d === 'string' && d.length > 20), 'description should say what the role is for');
    assert.equal(new Set(descriptions).size, result.length, 'descriptions should differ per role');
    assert.ok(descriptions.every(d => !/['"]/.test(d)), 'no quotes: descriptions are embedded in shell-quoted JSON and HCL');
  });

  it('returns empty array for publicDnsReadOnly (uses Reader built-in)', () => {
    const result = getAzureCustomRoles(['publicDnsReadOnly']);
    assert.equal(result.length, 0);
  });

  it('returns Resource Group Management custom role for publicDnsReadWrite', () => {
    const result = getAzureCustomRoles(['publicDnsReadWrite']);
    assert.equal(result.length, 1);
    assert.equal(result[0].name, 'Infoblox UDDI - Resource Group Management');
    assert.equal(result[0].permissions.length, 2);
  });

  it('deduplicates Resource Group Management across publicDnsReadWrite + privateDns', () => {
    const result = getAzureCustomRoles(['publicDnsReadWrite', 'privateDns']);
    assert.equal(result.length, 1, 'should deduplicate Resource Group Management');
    assert.equal(result[0].name, 'Infoblox UDDI - Resource Group Management');
  });

  it('returns DNS Resolver Discovery custom role for cloudForwardingDiscovery', () => {
    const result = getAzureCustomRoles(['cloudForwardingDiscovery']);
    assert.equal(result.length, 1);
    assert.equal(result[0].name, 'Infoblox UDDI - DNS Resolver Discovery');
    assert.equal(result[0].permissions.length, 6);
  });

  it('returns all unique custom roles when all features selected', () => {
    const allIds = Object.keys(AZURE_FEATURES);
    const result = getAzureCustomRoles(allIds);
    const names = result.map(r => r.name).sort();
    assert.deepStrictEqual(names, [
      'Cloud Inventory Viewer - Detailed',
      'Infoblox UDDI - DNS Resolver Discovery',
      'Infoblox UDDI - DNS Resolver Full Management',
      'Infoblox UDDI - Resource Group Management'
    ]);
  });
});

// --- generateAzurePolicy ---

describe('generateAzurePolicy', () => {
  it('returns empty string for empty input', () => {
    const result = generateAzurePolicy([]);
    assert.equal(result, '');
  });

  it('outputs Reader built-in role assignment for publicDnsReadOnly', () => {
    const result = generateAzurePolicy(['publicDnsReadOnly']);
    assert.ok(result.includes('az role assignment create'), 'should have role assignment');
    assert.ok(result.includes('"Reader"'), 'should reference Reader role');
    assert.ok(!result.includes('az role definition create'), 'should NOT have custom role definition');
  });

  it('outputs the least-privilege custom role instead of Reader for vnetNetworkDiscovery', () => {
    const result = generateAzurePolicy(['vnetNetworkDiscovery']);
    assert.ok(result.includes('"Name": "Cloud Inventory Viewer - Detailed"'), 'should define the discovery role');
    assert.ok(result.includes('Microsoft.Network/virtualNetworks/read'), 'should include discovery actions');
    assert.ok(!result.includes('--role "Reader"'), 'should NOT assign Reader');
  });

  it('creates the service principal before the first role assignment', () => {
    const result = generateAzurePolicy(ALL_IDS);
    const objectId = result.indexOf('SP_OBJECT_ID=$(az ad sp list');
    const spCreate = result.indexOf('SP_OBJECT_ID=$(az ad sp create --id');
    const firstAssignment = result.indexOf('az role assignment create');
    assert.ok(spCreate !== -1, 'should create the service principal');
    assert.ok(objectId !== -1 && objectId < spCreate && spCreate < firstAssignment, 'order: look up object ID, create SP if absent, assign');
  });

  it('stops without creating when the service principal lookup fails', () => {
    const out = runPasted(generateAzurePolicy(ALL_IDS), '*sp\\ list*');
    assert.deepEqual(out.match(/AZ\|\w+\|\w+\|\w+/g), ['AZ|ad|sp|list'], 'the lookup is the only az call');
    assert.ok(out.includes('CALLER_ALIVE status=1'));
  });

  it('creates the service principal once when the lookup finds none and assigns with its ID', () => {
    const out = runPasted(generateAzurePolicy(ALL_IDS), 'NEVER', '');
    assert.equal(out.match(/AZ\|ad\|sp\|create/g).length, 1);
    const assignees = [...out.matchAll(/--assignee-object-id (\S+)/g)].map(m => m[1]);
    assert.ok(assignees.length > 0 && assignees.every(a => a === 'created-sp-id'));
    assert.ok(out.includes('CALLER_ALIVE status=0'));
  });

  it('does not create the service principal when the lookup finds it', () => {
    const out = runPasted(generateAzurePolicy(ALL_IDS));
    assert.ok(!out.includes('AZ|ad|sp|create'));
    const assignees = [...out.matchAll(/--assignee-object-id (\S+)/g)].map(m => m[1]);
    assert.ok(assignees.length > 0 && assignees.every(a => a === 'found-sp-id'));
  });

  it('assigns by service principal object ID', () => {
    const result = generateAzurePolicy(ALL_IDS);
    const assignments = result.split('\n\n').filter(b => b.includes('az role assignment create'));
    assert.ok(assignments.length > 0);
    for (const block of assignments) {
      assert.ok(block.includes('--assignee-object-id "${SP_OBJECT_ID}"'), 'should use the object ID');
      assert.ok(block.includes('--assignee-principal-type ServicePrincipal'), 'should set the principal type');
    }
    assert.ok(!/--assignee\s/.test(result), 'should not use --assignee');
  });

  it('uses subscription scope for every assignment and AssignableScopes without multiSubscription', () => {
    const result = generateAzurePolicy(ALL_SINGLE_SUB_IDS);
    const calls = runPasted(result).split('AZ|').slice(1);
    const scopes = calls.filter(c => c.startsWith('role|assignment')).map(c => c.match(/--scope (\S+)/)[1]);
    const assignable = calls.filter(c => c.startsWith('role|definition')).map(c => JSON.parse(c.slice(c.indexOf('{'), c.lastIndexOf('}') + 1)).AssignableScopes);
    assert.ok(scopes.length > 0 && assignable.length > 0);
    assert.ok(scopes.every(s => s === SUBSCRIPTION_SCOPE), 'all scopes are the subscription');
    assert.ok(assignable.every(a => a.length === 1 && a[0] === SUBSCRIPTION_SCOPE), 'all AssignableScopes are the subscription');
    assert.ok(!result.includes('Microsoft.Management/managementGroups/$'), 'no management group scope without multiSubscription');
  });

  it('uses management group scope for every assignment and AssignableScopes with multiSubscription', () => {
    const result = generateAzurePolicy(ALL_IDS);
    const calls = runPasted(result).split('AZ|').slice(1);
    const scopes = calls.filter(c => c.startsWith('role|assignment')).map(c => c.match(/--scope (\S+)/)[1]);
    const assignable = calls.filter(c => c.startsWith('role|definition')).map(c => JSON.parse(c.slice(c.indexOf('{'), c.lastIndexOf('}') + 1)).AssignableScopes);
    assert.ok(scopes.length > 0 && assignable.length > 0);
    assert.ok(scopes.every(s => s === MANAGEMENT_GROUP_SCOPE), 'all scopes are the management group');
    assert.ok(assignable.every(a => a.length === 1 && a[0] === MANAGEMENT_GROUP_SCOPE), 'all AssignableScopes are the management group');
    assert.ok(!result.includes('"/subscriptions/'), 'no subscription scope left');
  });

  it('emits valid custom role JSON', () => {
    const result = generateAzurePolicy(ALL_IDS);
    // What az receives as --role-definition once the shell has expanded "${SCOPE}"
    const definitions = runPasted(result).split('AZ|').slice(1).filter(c => c.startsWith('role|definition'))
      .map(c => JSON.parse(c.slice(c.indexOf('{'), c.lastIndexOf('}') + 1)));
    assert.equal(definitions.length, 4);
    for (const def of definitions) {
      assert.ok(def.Name && def.Description && def.Actions.length > 0 && def.AssignableScopes.length === 1);
    }
  });

  it('outputs Reader + DNS Zone Contributor + Resource Group Management for publicDnsReadWrite', () => {
    const result = generateAzurePolicy(['publicDnsReadWrite']);
    assert.ok(result.includes('"Reader"'), 'should have Reader');
    assert.ok(result.includes('"DNS Zone Contributor"'), 'should have DNS Zone Contributor');
    assert.ok(result.includes('az role definition create'), 'should have custom role definition');
    assert.ok(result.includes('Resource Group Management'), 'should have Resource Group Management');
    // Should have 3 role assignment commands: Reader, DNS Zone Contributor, custom role
    const assignCount = (result.match(/az role assignment create/g) || []).length;
    assert.equal(assignCount, 3, 'should have 3 role assignments');
  });

  it('deduplicates Resource Group Management across publicDnsReadWrite + privateDns', () => {
    const result = generateAzurePolicy(['publicDnsReadWrite', 'privateDns']);
    const roleDefCount = (result.match(/az role definition create/g) || []).length;
    assert.equal(roleDefCount, 1, 'only 1 Resource Group Management definition');
  });

  it('outputs custom role JSON for cloud forwarding discovery', () => {
    const result = generateAzurePolicy(['cloudForwardingDiscovery']);
    assert.ok(result.includes('az role definition create'), 'should have role definition create');
    assert.ok(result.includes('Microsoft.Network/dnsResolvers/read'), 'should include permissions');
    assert.ok(result.includes('Infoblox UDDI'), 'should include custom role name');
  });

  it('includes 21 permissions for cloud forwarding full (outbound only, no inbound)', () => {
    const result = generateAzurePolicy(['cloudForwardingFull']);
    assert.ok(result.includes('Microsoft.Network/virtualNetworks/subnets/join/action'), 'should have subnets join');
    assert.ok(result.includes('Microsoft.Network/dnsResolvers/outboundEndpoints/join/action'), 'should have outbound join');
    assert.ok(!result.includes('Microsoft.Network/dnsResolvers/inboundEndpoints/write'), 'should NOT have inbound write');
    assert.ok(!result.includes('Microsoft.Network/dnsResolvers/inboundEndpoints/delete'), 'should NOT have inbound delete');
    assert.ok(result.includes('az role definition create'), 'should have role definition');
  });

  it('outputs only a comment hint for multiSubscription alone (no role to scope)', () => {
    const result = generateAzurePolicy(['multiSubscription']);
    assert.match(result, MULTI_ONLY_HINT);
    assert.ok(result.split('\n').every(line => line.startsWith('# ')), 'comments only, no commands');
  });

  it('runs in a subshell with strict mode and assigns its inputs at the top', () => {
    for (const ids of [ALL_IDS, ALL_SINGLE_SUB_IDS]) {
      const lines = generateAzurePolicy(ids).split('\n');
      assert.match(lines[0], /^# .*subshell.*without closing your terminal/);
      assert.equal(lines[1], '(');
      assert.equal(lines[2], 'set -euo pipefail');
      assert.equal(lines[lines.length - 1], ')');
      const firstAz = lines.findIndex(l => l.includes('az '));
      const assigned = lines.slice(0, firstAz).filter(l => /^[A-Z_]+=/.test(l)).map(l => l.split('=')[0]);
      assert.deepEqual(assigned, ['APPLICATION_ID', ids.includes('multiSubscription') ? 'MANAGEMENT_GROUP_ID' : 'SUBSCRIPTION_ID', 'SCOPE']);
    }
  });

  it('passes no bare placeholder to a command and uses only assigned variables', () => {
    for (const ids of [ALL_IDS, ALL_SINGLE_SUB_IDS]) {
      const result = generateAzurePolicy(ids);
      const lines = result.split('\n');
      for (const [i, line] of lines.entries()) {
        const placeholder = line.match(/<[A-Z_]+>/);
        if (!placeholder || line.startsWith('#')) continue;
        assert.match(line, /^[A-Z_]+="<[A-Z_]+>"$/, `placeholder only in an assignment: ${line}`);
        assert.ok(lines[i - 1].startsWith('# '), `assignment is explained by a comment: ${line}`);
      }
      const assigned = new Set([...result.matchAll(/^([A-Z_]+)=/gm)].map(m => m[1]));
      const used = [...result.matchAll(/\$\{?([A-Z_]+)/g)].map(m => m[1]);
      assert.ok(used.length > 0 && used.every(v => assigned.has(v)), 'every variable used is assigned');
      assert.ok(!/\$[A-Z_]/.test(result), 'variables are written as ${VAR}');
    }
  });

  it('stops at the first failed step and leaves the calling shell alive', () => {
    const out = runPasted(generateAzurePolicy(ALL_IDS), '*definition*');
    assert.equal((out.match(/AZ\|role\|definition/g) || []).length, 1, 'stops at the failed role definition');
    assert.ok(!out.slice(out.indexOf('AZ|role|definition') + 1).includes('AZ|'), 'no command after the failure');
    assert.ok(out.includes('CALLER_ALIVE status=1'), 'calling shell survives and sees the failure');
    assert.ok(runPasted(generateAzurePolicy(ALL_IDS)).includes('CALLER_ALIVE status=0'), 'succeeds when every step succeeds');
  });

  it('keeps the line shapes the CLI annotation in js/output.js relies on', () => {
    const blocks = generateAzurePolicy(ALL_IDS).split('\n\n');
    const assignments = blocks.filter(b => b.split('\n').some(l => l.startsWith('az role assignment create')));
    const definitions = blocks.filter(b => b.split('\n').some(l => l.startsWith('az role definition create')));
    assert.ok(assignments.length > 0 && assignments.every(b => /--role\s+"[^"]+"/.test(b)));
    assert.ok(definitions.length === 4 && definitions.every(b => /"Name":\s*"[^"]+"/.test(b)));
  });
});

// --- generateAzureTerraform ---

describe('generateAzureTerraform', () => {
  it('returns empty string for empty input', () => {
    const result = generateAzureTerraform([]);
    assert.equal(result, '');
  });

  it('outputs Reader built-in role assignment for publicDnsReadOnly', () => {
    const result = generateAzureTerraform(['publicDnsReadOnly']);
    assert.ok(result.includes('role_definition_name = "Reader"'), 'should reference Reader by name');
    assert.ok(result.includes('azurerm_role_assignment'), 'should have role assignment');
    assert.ok(result.includes('azurerm_subscription'), 'should have subscription data source');
    assert.ok(result.includes('var.infoblox_service_principal_id'), 'should assign to Infoblox service principal');
    // Should NOT have a custom role definition resource
    assert.ok(!result.includes('resource "azurerm_role_definition"'), 'should NOT create custom role definition');
  });

  it('outputs Reader + custom role for publicDnsReadWrite', () => {
    const result = generateAzureTerraform(['publicDnsReadWrite']);
    assert.ok(result.includes('"Reader"'), 'should have Reader');
    assert.ok(result.includes('"DNS Zone Contributor"'), 'should have DNS Zone Contributor');
    const resourceBlocks = result.match(/resource "azurerm_role_definition"/g);
    assert.equal(resourceBlocks.length, 1, 'should have 1 custom role definition for Resource Group Management');
  });

  it('deduplicates Resource Group Management for publicDnsReadWrite + privateDns', () => {
    const result = generateAzureTerraform(['publicDnsReadWrite', 'privateDns']);
    const resourceBlocks = result.match(/resource "azurerm_role_definition"/g);
    assert.equal(resourceBlocks.length, 1, 'should have only one Resource Group Management definition');
  });

  it('outputs azurerm_role_definition for cloud forwarding', () => {
    const result = generateAzureTerraform(['cloudForwardingDiscovery']);
    assert.ok(result.includes('resource "azurerm_role_definition"'), 'should have role definition');
    assert.ok(result.includes('azurerm_role_assignment'), 'should have role assignment');
    assert.ok(result.includes('Microsoft.Network/dnsResolvers/read'), 'should have permissions');
  });

  it('outputs the least-privilege custom role instead of Reader for computeDiscovery', () => {
    const result = generateAzureTerraform(['computeDiscovery']);
    assert.ok(result.includes('name        = "Cloud Inventory Viewer - Detailed"'), 'should define the discovery role');
    assert.ok(result.includes('Microsoft.Compute/virtualMachines/read'), 'should include discovery actions');
    assert.ok(!result.includes('"Reader"'), 'should NOT assign Reader');
  });

  it('declares every referenced variable, and only those', () => {
    for (const ids of [ALL_SINGLE_SUB_IDS, ALL_IDS]) {
      const result = generateAzureTerraform(ids);
      const used = new Set([...result.matchAll(/\bvar\.([a-z_]+)/g)].map(m => m[1]));
      const declared = new Set([...result.matchAll(/^variable "([a-z_]+)"/gm)].map(m => m[1]));
      assert.ok(used.size > 0);
      assert.deepStrictEqual([...used].sort(), [...declared].sort());
    }
  });

  it('references only declared data sources and resources, and uses every data source', () => {
    for (const ids of [ALL_SINGLE_SUB_IDS, ALL_IDS]) {
      const result = generateAzureTerraform(ids);
      const dataDeclared = [...result.matchAll(/^data "([a-z_]+)" "([a-z_]+)"/gm)].map(m => `${m[1]}.${m[2]}`);
      const dataUsed = new Set([...result.matchAll(/\bdata\.([a-z_]+\.[a-z_]+)\./g)].map(m => m[1]));
      assert.deepStrictEqual([...dataUsed].sort(), [...dataDeclared].sort());
      const resources = new Set([...result.matchAll(/^resource "([a-z_]+)" "([a-z0-9_]+)"/gm)].map(m => `${m[1]}.${m[2]}`));
      for (const m of result.matchAll(/= (azurerm_[a-z_]+\.[a-z0-9_]+)\./g)) {
        assert.ok(resources.has(m[1]), `${m[1]} should be declared`);
      }
    }
  });

  it('is self-contained: provider requirements and provider block', () => {
    const result = generateAzureTerraform(['publicDnsReadOnly']);
    assert.ok(result.includes('required_providers'), 'should pin the provider');
    assert.ok(result.includes('source  = "hashicorp/azurerm"'), 'should name the provider source');
    assert.ok(/provider "azurerm" \{\n  features \{\}\n  subscription_id = var\.subscription_id\n\}/.test(result), 'should configure the provider');
    assert.ok(result.includes('Not the application (client) ID'), 'should say the principal is the object ID');
  });

  it('never feeds role_definition_id from a role definition data source', () => {
    const result = generateAzureTerraform(ALL_IDS);
    assert.ok(!result.includes('data "azurerm_role_definition"'), 'no role definition data source');
    const ids = [...result.matchAll(/role_definition_id\s*=\s*(\S+)/g)].map(m => m[1]);
    assert.ok(ids.length > 0);
    for (const ref of ids) {
      assert.match(ref, /^azurerm_role_definition\.[a-z0-9_]+\.role_definition_resource_id$/);
    }
    const builtIn = [...result.matchAll(/role_definition_name = "([^"]+)"/g)].map(m => m[1]).sort();
    assert.deepStrictEqual(builtIn, ['DNS Zone Contributor', 'Private DNS Zone Contributor', 'Reader']);
  });

  it('uses subscription scope everywhere without multiSubscription', () => {
    const result = generateAzureTerraform(ALL_SINGLE_SUB_IDS);
    const scopes = [...result.matchAll(/^\s+scope\s+= (\S+)$/gm)].map(m => m[1]);
    assert.ok(scopes.length > 0);
    assert.ok(scopes.every(s => s === 'data.azurerm_subscription.current.id'));
    assert.ok(!result.includes('management_group'), 'no management group without multiSubscription');
  });

  it('uses management group scope everywhere with multiSubscription', () => {
    const result = generateAzureTerraform(ALL_IDS);
    const scopes = [...result.matchAll(/^\s+scope\s+= (\S+)$/gm)].map(m => m[1]);
    const assignable = [...result.matchAll(/assignable_scopes = \[\n\s+(\S+)\n/g)].map(m => m[1]);
    assert.ok(scopes.length > 0 && assignable.length === 4);
    assert.ok(scopes.every(s => s === 'data.azurerm_management_group.target.id'));
    assert.ok(assignable.every(s => s === 'data.azurerm_management_group.target.id'));
    assert.ok(!result.includes('azurerm_subscription'), 'no unused subscription data source');
  });

  it('outputs only a comment hint for multiSubscription alone (no role to scope)', () => {
    const result = generateAzureTerraform(['multiSubscription']);
    assert.match(result, MULTI_ONLY_HINT);
    assert.ok(result.split('\n').every(line => line.startsWith('# ')), 'comments only, no resources');
  });
});

// --- generateAzureGuide ---

describe('generateAzureGuide', () => {
  it('returns empty string for empty input', () => {
    const result = generateAzureGuide([]);
    assert.equal(result, '');
  });

  it('returns numbered steps for publicDnsReadOnly with Reader role', () => {
    const guide = generateAzureGuide(['publicDnsReadOnly']);
    assert.ok(guide.includes('1.'), 'should have step 1');
    assert.ok(guide.toLowerCase().includes('service principal'), 'should mention service principal');
    assert.ok(guide.includes('"Reader"'), 'should mention Reader role');
    assert.ok(guide.toLowerCase().includes('infoblox portal'), 'should end with Infoblox Portal');
  });

  it('includes management group instructions and the per-subscription alternative for multiSubscription', () => {
    const guide = generateAzureGuide(['vnetNetworkDiscovery', 'multiSubscription']);
    assert.ok(guide.includes('Management groups >'), 'should navigate to the management group');
    assert.ok(guide.includes('management group as assignable scope'), 'custom role scope should be the management group');
    assert.ok(guide.includes('repeat the role assignments in every subscription'), 'should name the documented alternative');
    assert.ok(!guide.includes('Subscriptions > your subscription'), 'should not send the user to a single subscription');
  });

  it('stays at subscription scope without multiSubscription', () => {
    const guide = generateAzureGuide(['vnetNetworkDiscovery']);
    assert.ok(guide.includes('Subscriptions > your subscription'), 'should navigate to the subscription');
    assert.ok(guide.includes('subscription as assignable scope'), 'custom role scope should be the subscription');
    assert.ok(!guide.toLowerCase().includes('management group'), 'no management group without multiSubscription');
  });

  it('starts with the Infoblox-owned application and keeps the client secret as second option', () => {
    const guide = generateAzureGuide(['vnetNetworkDiscovery']);
    const infobloxApp = guide.indexOf('az ad sp create --id <application ID shown in the Infoblox Portal>');
    const appRegistration = guide.indexOf('App registrations');
    const firstAssignment = guide.indexOf('Access control (IAM)');
    assert.ok(infobloxApp !== -1 && appRegistration !== -1);
    assert.ok(infobloxApp < appRegistration && appRegistration < firstAssignment, 'order: Infoblox application, app registration, role assignment');
  });

  it('ends with single-subscription onboarding and keeps the credential options apart', () => {
    const [discovery, clientId, staticCreds] = generateAzureGuide(['vnetNetworkDiscovery']).trim().split('\n').slice(-3);
    assert.ok(discovery.includes('Integrations > Discovery > Cloud') && discovery.includes('Account Preference "Single"'));
    assert.ok(discovery.includes('enter the target Subscription ID when the discovery wizard asks for it, apart from the credential fields'), 'Single mode asks for the Subscription ID for both credential options');
    assert.ok(clientId.includes('Client ID + Tenant ID') && clientId.includes('enter the Tenant ID.'));
    assert.ok(!clientId.includes('Client Secret'), 'no static credential input in the Client ID + Tenant ID step');
    assert.ok(staticCreds.includes('Configure > Administration > Credentials > Create > Microsoft Azure'));
    assert.ok(staticCreds.includes('(Tenant ID, Client ID, Client Secret)') && !staticCreds.includes('Subscription ID'));
    assert.ok(!generateAzureGuide(['vnetNetworkDiscovery']).includes('Auto-Discover Multiple'));
  });

  it('ends with multi-subscription onboarding for multiSubscription', () => {
    const [discovery, clientId, staticCreds] = generateAzureGuide(['vnetNetworkDiscovery', 'multiSubscription']).trim().split('\n').slice(-3);
    assert.ok(discovery.includes('Account Preference to "Auto-Discover Multiple"') && !discovery.includes('"Single"'));
    assert.ok(discovery.includes('enter the target Subscription ID when the discovery wizard asks for it, apart from the credential fields'));
    assert.ok(!(discovery + clientId + staticCreds).includes('only for Account Preference'), 'no claim that Subscription ID is Single-only');
    assert.ok(!clientId.includes('Client Secret'));
    assert.ok(staticCreds.includes('(Tenant ID, Client ID, Client Secret)') && staticCreds.toLowerCase().includes('infoblox portal'));
  });

  it('outputs only a hint for multiSubscription alone (no role to scope)', () => {
    const guide = generateAzureGuide(['multiSubscription']);
    assert.match(guide, MULTI_ONLY_HINT);
    assert.ok(!/^\d+\./m.test(guide), 'no steps');
  });

  it('combines Reader and cloud forwarding custom role steps', () => {
    const guide = generateAzureGuide(['publicDnsReadOnly', 'cloudForwardingDiscovery']);
    assert.ok(guide.includes('1.'), 'should have numbered steps');
    assert.ok(guide.includes('"Reader"'), 'should mention Reader role');
    assert.ok(guide.toLowerCase().includes('dns resolver discovery'), 'should mention DNS Resolver custom role');
  });

  it('ends with Infoblox Portal configuration step', () => {
    const guide = generateAzureGuide(['vnetNetworkDiscovery']);
    const lines = guide.trim().split('\n');
    const lastLine = lines[lines.length - 1].toLowerCase();
    assert.ok(lastLine.includes('infoblox portal'), 'last step should mention Infoblox Portal');
  });

  it('deduplicates Resource Group Management in guide for publicDnsReadWrite + privateDns', () => {
    const guide = generateAzureGuide(['publicDnsReadWrite', 'privateDns']);
    const customRoleMentions = (guide.match(/custom role named "Infoblox UDDI - Resource Group Management"/g) || []).length;
    assert.equal(customRoleMentions, 1, 'should mention Resource Group Management creation only once');
  });
});
