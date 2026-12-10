/**
 * Azure permission data for UDDI Permission Scope Helper.
 *
 * Feature categories with built-in role assignments and/or custom role
 * definitions and per-role/permission rationale strings. All data sourced from
 * the Infoblox Universal DDI Admin Guide.
 *
 * Azure uses a role-based model:
 * - Discovery/asset features (network, compute, storage, monitoring) use the
 *   custom role **Cloud Inventory Viewer - Detailed** from the Infoblox
 *   "Discovery Sync Policy file for a single or multi-subscription sync" page.
 * - DNS sync uses built-in **DNS Zone Contributor** / **Private DNS Zone
 *   Contributor** for write access, plus Reader for read access, and a custom
 *   role for resource group management.
 * - Cloud Forwarding uses custom roles scoped to DNS Private Resolver and
 *   forwarding ruleset permissions.
 */

// Infoblox documents one action list for discovery and no mapping of actions to
// asset types, so every discovery feature shares this role with the full list.
const cloudInventoryViewerRole = {
  name: 'Cloud Inventory Viewer - Detailed',
  description: 'Infoblox Universal DDI - Read-only view of Azure compute, network, storage and monitoring resources for asset discovery',
  permissions: [
    'Microsoft.Resources/subscriptions/read',
    'Microsoft.Resources/subscriptions/resourceGroups/read',
    'Microsoft.Compute/virtualMachines/read',
    'Microsoft.Compute/virtualMachineScaleSets/read',
    'Microsoft.Compute/disks/read',
    'Microsoft.Network/virtualNetworks/read',
    'Microsoft.Network/virtualNetworks/subnets/read',
    'Microsoft.Network/networkInterfaces/read',
    'Microsoft.Network/networkInterfaces/ipConfigurations/read',
    'Microsoft.Network/networkSecurityGroups/read',
    'Microsoft.Network/publicIPAddresses/read',
    'Microsoft.Network/routeTables/read',
    'Microsoft.Network/loadBalancers/read',
    'Microsoft.Network/applicationGateways/read',
    'Microsoft.Network/azureFirewalls/read',
    'Microsoft.Network/natGateways/read',
    'Microsoft.Network/privateEndpoints/read',
    'Microsoft.Network/privateLinkServices/read',
    'Microsoft.Network/virtualNetworkGateways/read',
    'Microsoft.Network/connections/read',
    'Microsoft.Network/virtualHubs/read',
    'Microsoft.Network/virtualWans/read',
    'Microsoft.Network/vpnGateways/read',
    'Microsoft.Network/networkWatchers/read',
    'Microsoft.Network/networkWatchers/flowLogs/read',
    'Microsoft.Storage/storageAccounts/read',
    'Microsoft.Storage/storageAccounts/blobServices/containers/read',
    'Microsoft.Management/managementGroups/read',
    'Microsoft.Insights/metrics/read',
    'Microsoft.Resources/tenants/read',
    'Microsoft.Network/trafficManagerProfiles/read'
  ],
  scope: 'subscription'
};

const resourceGroupManagementRole = {
  name: 'Infoblox UDDI - Resource Group Management',
  description: 'Infoblox Universal DDI - Create and delete resource groups for DNS zone management',
  permissions: [
    'Microsoft.Resources/subscriptions/resourceGroups/write',
    'Microsoft.Resources/subscriptions/resourceGroups/delete'
  ],
  scope: 'subscription'
};

const vnetNetworkDiscovery = {
  id: 'vnetNetworkDiscovery',
  product: 'assetInsight',
  name: 'VNet / Network Discovery',
  question: 'Discover VNets, subnets, network topology?',
  roles: [],
  customRole: cloudInventoryViewerRole,
  rationale: {
    'Cloud Inventory Viewer - Detailed': 'Read-only discovery role documented by Infoblox — covers VNets, subnets, NICs, public IPs, NSGs, route tables, and other network resource types'
  }
};

const computeDiscovery = {
  id: 'computeDiscovery',
  product: 'assetInsight',
  name: 'Compute Discovery',
  question: 'VMs, disks, VM Scale Sets?',
  roles: [],
  customRole: cloudInventoryViewerRole,
  rationale: {
    'Cloud Inventory Viewer - Detailed': 'Read-only discovery role documented by Infoblox — covers VMs, VM Scale Sets, and managed disks'
  }
};

const storageDiscovery = {
  id: 'storageDiscovery',
  product: 'assetInsight',
  name: 'Storage Discovery',
  question: 'Discover storage accounts and containers?',
  roles: [],
  customRole: cloudInventoryViewerRole,
  rationale: {
    'Cloud Inventory Viewer - Detailed': 'Read-only discovery role documented by Infoblox — covers storage accounts and blob containers'
  }
};

const azureMonitoringStats = {
  id: 'azureMonitoringStats',
  product: 'assetInsight',
  name: 'Monitoring Stats',
  question: 'Discover VM monitoring metrics?',
  roles: [],
  customRole: cloudInventoryViewerRole,
  rationale: {
    'Cloud Inventory Viewer - Detailed': 'Read-only discovery role documented by Infoblox — covers monitoring metrics'
  }
};

const publicDnsReadOnly = {
  id: 'publicDnsReadOnly',
  product: 'ddi',
  name: 'Public DNS - Read-Only',
  question: 'Sync public DNS zones?',
  subQuestion: 'Read-only',
  roles: [
    { name: 'Reader', builtIn: true, scope: 'subscription' }
  ],
  rationale: {
    'Reader': 'Grants read-only access to view all resources — covers public and private DNS zones and record sets'
  }
};

const publicDnsReadWrite = {
  id: 'publicDnsReadWrite',
  product: 'ddi',
  name: 'Public DNS - Read-Write',
  question: 'Sync public DNS zones?',
  subQuestion: 'Read-write (bidirectional)',
  roles: [
    { name: 'Reader', builtIn: true, scope: 'subscription' },
    { name: 'DNS Zone Contributor', builtIn: true, scope: 'subscription' }
  ],
  customRole: resourceGroupManagementRole,
  rationale: {
    'Reader': 'Grants read-only access to view all resources — covers discovery of existing DNS zones and records',
    'DNS Zone Contributor': 'Create, update, and delete public DNS zones and records for bidirectional sync',
    'Microsoft.Resources/subscriptions/resourceGroups/write': 'Create resource groups for DNS zone management',
    'Microsoft.Resources/subscriptions/resourceGroups/delete': 'Delete resource groups during DNS zone cleanup'
  }
};

const privateDns = {
  id: 'privateDns',
  product: 'ddi',
  name: 'Private DNS Sync',
  question: 'Sync private DNS zones?',
  roles: [
    { name: 'Reader', builtIn: true, scope: 'subscription' },
    { name: 'Private DNS Zone Contributor', builtIn: true, scope: 'subscription' }
  ],
  customRole: resourceGroupManagementRole,
  rationale: {
    'Reader': 'Grants read-only access to view all resources — covers discovery of private DNS zones and records',
    'Private DNS Zone Contributor': 'Write access to private DNS zones and records for bidirectional sync',
    'Microsoft.Resources/subscriptions/resourceGroups/write': 'Create resource groups for DNS zone management',
    'Microsoft.Resources/subscriptions/resourceGroups/delete': 'Delete resource groups during DNS zone cleanup'
  }
};

const cloudForwardingDiscovery = {
  id: 'cloudForwardingDiscovery',
  product: 'ddi',
  name: 'Cloud Forwarding - Discovery Only',
  question: 'Manage Azure DNS Private Resolvers?',
  subQuestion: 'Discovery only',
  roles: [],
  customRole: {
    name: 'Infoblox UDDI - DNS Resolver Discovery',
    description: 'Infoblox Universal DDI - Read-only access to DNS Private Resolvers and forwarding rulesets',
    permissions: [
      'Microsoft.Network/dnsResolvers/read',
      'Microsoft.Network/dnsResolvers/inboundEndpoints/read',
      'Microsoft.Network/dnsResolvers/outboundEndpoints/read',
      'Microsoft.Network/dnsForwardingRulesets/read',
      'Microsoft.Network/dnsForwardingRulesets/forwardingRules/read',
      'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/read'
    ],
    scope: 'subscription'
  },
  rationale: {
    'Microsoft.Network/dnsResolvers/read': 'List and read DNS Private Resolver instances',
    'Microsoft.Network/dnsResolvers/inboundEndpoints/read': 'Read inbound endpoint configurations',
    'Microsoft.Network/dnsResolvers/outboundEndpoints/read': 'Read outbound endpoint configurations',
    'Microsoft.Network/dnsForwardingRulesets/read': 'List and read DNS forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/forwardingRules/read': 'Read individual forwarding rules',
    'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/read': 'Read VNet links associated with forwarding rulesets'
  }
};

const cloudForwardingFull = {
  id: 'cloudForwardingFull',
  product: 'ddi',
  name: 'Cloud Forwarding - Full Management',
  question: 'Manage Azure DNS Private Resolvers?',
  subQuestion: 'Full management',
  roles: [],
  customRole: {
    name: 'Infoblox UDDI - DNS Resolver Full Management',
    description: 'Infoblox Universal DDI - Full management of DNS Private Resolvers, forwarding rulesets, and VNet links',
    permissions: [
      'Microsoft.Network/dnsResolvers/read',
      'Microsoft.Network/dnsResolvers/write',
      'Microsoft.Network/dnsResolvers/delete',
      'Microsoft.Network/dnsResolvers/outboundEndpoints/read',
      'Microsoft.Network/dnsResolvers/outboundEndpoints/write',
      'Microsoft.Network/dnsResolvers/outboundEndpoints/delete',
      'Microsoft.Network/dnsResolvers/outboundEndpoints/join/action',
      'Microsoft.Network/dnsForwardingRulesets/read',
      'Microsoft.Network/dnsForwardingRulesets/write',
      'Microsoft.Network/dnsForwardingRulesets/delete',
      'Microsoft.Network/dnsForwardingRulesets/join/action',
      'Microsoft.Network/dnsForwardingRulesets/forwardingRules/read',
      'Microsoft.Network/dnsForwardingRulesets/forwardingRules/write',
      'Microsoft.Network/dnsForwardingRulesets/forwardingRules/delete',
      'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/read',
      'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/write',
      'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/delete',
      'Microsoft.Network/virtualNetworks/read',
      'Microsoft.Network/virtualNetworks/listDnsResolvers/action',
      'Microsoft.Network/virtualNetworks/subnets/read',
      'Microsoft.Network/virtualNetworks/subnets/join/action'
    ],
    scope: 'subscription'
  },
  rationale: {
    'Microsoft.Network/dnsResolvers/read': 'List and read DNS Private Resolver instances',
    'Microsoft.Network/dnsResolvers/write': 'Create and update DNS Private Resolver instances',
    'Microsoft.Network/dnsResolvers/delete': 'Delete DNS Private Resolver instances',
    'Microsoft.Network/dnsResolvers/outboundEndpoints/read': 'Read outbound endpoint configurations',
    'Microsoft.Network/dnsResolvers/outboundEndpoints/write': 'Create and update outbound endpoints',
    'Microsoft.Network/dnsResolvers/outboundEndpoints/delete': 'Delete outbound endpoints',
    'Microsoft.Network/dnsResolvers/outboundEndpoints/join/action': 'Join outbound endpoints to forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/read': 'List and read DNS forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/write': 'Create and update DNS forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/delete': 'Delete DNS forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/join/action': 'Join forwarding rulesets to outbound endpoints',
    'Microsoft.Network/dnsForwardingRulesets/forwardingRules/read': 'Read individual forwarding rules',
    'Microsoft.Network/dnsForwardingRulesets/forwardingRules/write': 'Create and update forwarding rules',
    'Microsoft.Network/dnsForwardingRulesets/forwardingRules/delete': 'Delete forwarding rules',
    'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/read': 'Read VNet links associated with forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/write': 'Create and update VNet links for forwarding rulesets',
    'Microsoft.Network/dnsForwardingRulesets/virtualNetworkLinks/delete': 'Delete VNet links from forwarding rulesets',
    'Microsoft.Network/virtualNetworks/read': 'List virtual networks for resolver placement',
    'Microsoft.Network/virtualNetworks/listDnsResolvers/action': 'List DNS resolvers associated with virtual networks',
    'Microsoft.Network/virtualNetworks/subnets/read': 'Read subnet configurations for resolver endpoint placement',
    'Microsoft.Network/virtualNetworks/subnets/join/action': 'Join resolver endpoints to virtual network subnets'
  }
};

const multiSubscription = {
  id: 'multiSubscription',
  product: 'both',
  name: 'Multi-Subscription',
  question: 'Discover across multiple subscriptions?',
  guidance: true,
  roles: [],
  rationale: {
    'Management Group Scope': 'Assigning roles at management group level grants access to all subscriptions within that group'
  }
};

/**
 * All Azure feature categories for the UDDI Permission Scope Helper.
 *
 * Keys are feature IDs, values contain roles (built-in), customRole and
 * per-role/permission rationale. Discovery/asset features share the custom role
 * Cloud Inventory Viewer - Detailed. DNS sync features combine Reader with DNS
 * Zone Contributor or Private DNS Zone Contributor plus a custom role for
 * resource group management. Cloud Forwarding uses custom roles for DNS Private
 * Resolver permissions. Multi-Subscription moves every role and assignment of
 * the other selected features to management group scope.
 */
export const AZURE_FEATURES = {
  vnetNetworkDiscovery,
  computeDiscovery,
  storageDiscovery,
  azureMonitoringStats,
  publicDnsReadOnly,
  publicDnsReadWrite,
  privateDns,
  cloudForwardingDiscovery,
  cloudForwardingFull,
  multiSubscription
};

// Shown when Multi-Subscription is the only selected feature: there is no role to scope yet.
const MULTI_SUBSCRIPTION_ONLY_HINT = [
  'Multi-Subscription only changes the scope of the roles (management group instead of subscription).',
  'Select at least one capability to generate output.'
];

/**
 * Merge and deduplicate built-in roles from selected Azure feature IDs.
 *
 * Collects all roles[] entries from selected features, deduplicates by role
 * name, and returns an array of unique { name, builtIn, scope } objects.
 * Features with empty roles (discovery, cloud forwarding, multi-subscription)
 * contribute nothing to the result.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AZURE_FEATURES
 * @returns {Array<{name: string, builtIn: boolean, scope: string}>} Deduplicated roles
 */
export function getAzureRoles(selectedFeatureIds) {
  const seen = new Map();
  for (const id of selectedFeatureIds) {
    const feature = AZURE_FEATURES[id];
    if (feature && Array.isArray(feature.roles)) {
      for (const role of feature.roles) {
        if (!seen.has(role.name)) {
          seen.set(role.name, { name: role.name, builtIn: role.builtIn, scope: role.scope });
        }
      }
    }
  }
  return [...seen.values()];
}

/**
 * Collect and deduplicate custom roles from selected Azure feature IDs.
 *
 * Multiple features may share the same custom role object (e.g. Resource Group
 * Management is shared by Public DNS Read-Write and Private DNS, Cloud Inventory
 * Viewer - Detailed by all discovery features). This function deduplicates by
 * custom role name.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AZURE_FEATURES
 * @returns {Array<{name: string, description: string, permissions: string[], scope: string}>} Deduplicated custom roles
 */
export function getAzureCustomRoles(selectedFeatureIds) {
  const seen = new Map();
  for (const id of selectedFeatureIds) {
    const feature = AZURE_FEATURES[id];
    if (feature && feature.customRole) {
      if (!seen.has(feature.customRole.name)) {
        seen.set(feature.customRole.name, feature.customRole);
      }
    }
  }
  return [...seen.values()];
}

/**
 * Generate Azure CLI commands for role assignments and custom role definitions.
 *
 * The script runs in a subshell with strict mode and takes its inputs from
 * variables assigned at the top. It creates the service principal first, then produces `az role assignment create`
 * commands for deduplicated built-in roles and custom role JSON +
 * `az role definition create` for custom roles. With multiSubscription selected,
 * every scope and AssignableScopes entry is the management group.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AZURE_FEATURES
 * @returns {string} Azure CLI commands string
 */
export function generateAzurePolicy(selectedFeatureIds) {
  const roles = getAzureRoles(selectedFeatureIds);
  const customRoles = getAzureCustomRoles(selectedFeatureIds);

  const hasMultiSub = selectedFeatureIds.includes('multiSubscription');

  if (roles.length === 0 && customRoles.length === 0) {
    return hasMultiSub ? MULTI_SUBSCRIPTION_ONLY_HINT.map(line => `# ${line}`).join('\n') : '';
  }

  const parts = [];

  // Subshell + strict mode: a failed step stops the script, the customer's terminal stays open
  parts.push(`# Runs in a subshell: a failed step stops the script without closing your terminal.
(
set -euo pipefail`);

  // Values to fill in — every later command uses these variables
  parts.push(`# Application (client) ID shown in the Infoblox Portal (Type of Access "Client ID + Tenant ID",
# no client secret needed), or the application (client) ID of your own app registration (static credentials).
APPLICATION_ID="<APPLICATION_ID>"
${hasMultiSub
    ? `# ID (name) of the management group that contains the subscriptions to discover.
MANAGEMENT_GROUP_ID="<MANAGEMENT_GROUP_ID>"
SCOPE="/providers/Microsoft.Management/managementGroups/\${MANAGEMENT_GROUP_ID}"`
    : `# ID of the Azure subscription to grant Infoblox Universal DDI access to.
SUBSCRIPTION_ID="<SUBSCRIPTION_ID>"
SCOPE="/subscriptions/\${SUBSCRIPTION_ID}"`}`);

  // Service principal — must exist before any role assignment
  parts.push(`# Object ID of the application's service principal (role assignments need it, not the application ID).
# The service principal is created only if the lookup finds none; a failed lookup stops the script.
SP_OBJECT_ID=$(az ad sp list --filter "appId eq '\${APPLICATION_ID}'" --query "[0].id" --output tsv)
if [ -z "\${SP_OBJECT_ID}" ]; then
  SP_OBJECT_ID=$(az ad sp create --id "\${APPLICATION_ID}" --query id --output tsv)
fi`);

  if (hasMultiSub) {
    parts.push(`# Multi-Subscription: roles are created and assigned at management group scope
# and are inherited by all subscriptions within the management group.`);
  }

  // Built-in role assignments
  for (const role of roles) {
    parts.push(`az role assignment create \\
  --assignee-object-id "\${SP_OBJECT_ID}" \\
  --assignee-principal-type ServicePrincipal \\
  --role "${role.name}" \\
  --scope "\${SCOPE}"`);
  }

  // Custom roles (Cloud Inventory Viewer, Resource Group Management, Cloud Forwarding) — deduplicated
  for (const cr of customRoles) {
    const actionsJson = cr.permissions.map(p => `    "${p}"`).join(',\n');
    parts.push(`# Custom Role: ${cr.name}
az role definition create --role-definition '{
  "Name": "${cr.name}",
  "Description": "${cr.description}",
  "Actions": [
${actionsJson}
  ],
  "AssignableScopes": ["'"\${SCOPE}"'"]
}'

az role assignment create \\
  --assignee-object-id "\${SP_OBJECT_ID}" \\
  --assignee-principal-type ServicePrincipal \\
  --role "${cr.name}" \\
  --scope "\${SCOPE}"`);
  }

  parts.push(')');

  return parts.join('\n\n');
}

/**
 * Generate Terraform HCL for Azure role assignments and custom role definitions.
 *
 * Produces a self-contained configuration: provider requirements, variables,
 * azurerm_role_assignment blocks for deduplicated built-in roles and
 * azurerm_role_definition + azurerm_role_assignment for custom roles. With
 * multiSubscription selected, everything is scoped to the management group.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AZURE_FEATURES
 * @returns {string} Terraform HCL string
 */
export function generateAzureTerraform(selectedFeatureIds) {
  const roles = getAzureRoles(selectedFeatureIds);
  const customRoles = getAzureCustomRoles(selectedFeatureIds);

  const hasMultiSub = selectedFeatureIds.includes('multiSubscription');

  if (roles.length === 0 && customRoles.length === 0) {
    return hasMultiSub ? MULTI_SUBSCRIPTION_ONLY_HINT.map(line => `# ${line}`).join('\n') : '';
  }

  const scope = hasMultiSub ? 'data.azurerm_management_group.target.id' : 'data.azurerm_subscription.current.id';
  const parts = [];

  parts.push(`terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

variable "subscription_id" {
  description = "ID of the Azure subscription ${hasMultiSub ? 'the provider authenticates against' : 'to grant Infoblox Universal DDI access to'}"
  type        = string
}

variable "infoblox_service_principal_id" {
  description = "Object ID of the service principal (enterprise application) used by Infoblox Universal DDI. Not the application (client) ID. Look it up with: az ad sp show --id <application ID> --query id --output tsv"
  type        = string
}`);

  // Scope data source
  if (hasMultiSub) {
    parts.push(`variable "management_group_name" {
  description = "Name (ID) of the management group that contains the subscriptions to discover"
  type        = string
}

# Multi-Subscription: roles are created and assigned at management group scope
data "azurerm_management_group" "target" {
  name = var.management_group_name
}`);
  } else {
    parts.push(`data "azurerm_subscription" "current" {}`);
  }

  // Built-in role assignments
  for (const role of roles) {
    const resourceName = role.name.toLowerCase().replace(/\s+/g, '_');
    parts.push(`resource "azurerm_role_assignment" "infoblox_uddi_${resourceName}" {
  scope                = ${scope}
  role_definition_name = "${role.name}"
  principal_id         = var.infoblox_service_principal_id
}`);
  }

  // Custom role definitions (Cloud Inventory Viewer, Resource Group Management, Cloud Forwarding) — deduplicated
  for (const cr of customRoles) {
    const resourceName = cr.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const actionsHcl = cr.permissions.map(p => `      "${p}"`).join(',\n');
    parts.push(`resource "azurerm_role_definition" "${resourceName}" {
  name        = "${cr.name}"
  scope       = ${scope}
  description = "${cr.description}"

  permissions {
    actions = [
${actionsHcl}
    ]
    not_actions = []
  }

  assignable_scopes = [
    ${scope}
  ]
}

resource "azurerm_role_assignment" "${resourceName}" {
  scope              = ${scope}
  role_definition_id = azurerm_role_definition.${resourceName}.role_definition_resource_id
  principal_id       = var.infoblox_service_principal_id
}`);
  }

  return parts.join('\n\n');
}

/**
 * Generate a step-by-step setup guide for selected Azure features.
 *
 * Produces numbered plain text instructions starting with service principal
 * creation, followed by role assignments, and ending with Infoblox Portal
 * configuration.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AZURE_FEATURES
 * @returns {string} Plain text guide with numbered steps
 */
export function generateAzureGuide(selectedFeatureIds) {
  const roles = getAzureRoles(selectedFeatureIds);
  const customRoles = getAzureCustomRoles(selectedFeatureIds);

  const hasMultiSub = selectedFeatureIds.includes('multiSubscription');

  if (roles.length === 0 && customRoles.length === 0) {
    return hasMultiSub ? MULTI_SUBSCRIPTION_ONLY_HINT.join('\n') : '';
  }

  const scopeName = hasMultiSub ? 'management group' : 'subscription';
  const steps = [];
  let stepNum = 1;

  // Service principal: Infoblox-owned application (default) or own app registration
  steps.push(`${stepNum}. In the Infoblox Portal, go to Integrations > Discovery > Cloud > Create > Azure and click Create Application. With Type of Access "Client ID + Tenant ID" (the default) the portal shows an Application ID and Application Name; no client secret is needed.`);
  stepNum++;

  steps.push(`${stepNum}. In Azure, if the service principal for that application does not exist yet, create it: az ad sp create --id <application ID shown in the Infoblox Portal>`);
  stepNum++;

  steps.push(`${stepNum}. Alternative (static credentials): instead of steps 1-2, go to Microsoft Entra ID > App registrations > New registration in the Azure Portal, create a client secret under Certificates & secrets and note the Tenant ID, Client (Application) ID, and Client Secret.${hasMultiSub ? ' Infoblox documents multi-subscription discovery with static credentials.' : ''}`);
  stepNum++;

  if (hasMultiSub) {
    steps.push(`${stepNum}. Navigate to Management groups > the management group that contains your subscriptions > Access control (IAM). Roles assigned here are inherited by all subscriptions within the management group.`);
  } else {
    steps.push(`${stepNum}. Navigate to Subscriptions > your subscription > Access control (IAM).`);
  }
  stepNum++;

  // Built-in role assignments
  for (const role of roles) {
    steps.push(`${stepNum}. Click "Add role assignment" and assign the "${role.name}" role to the service principal.`);
    stepNum++;
  }

  // Custom role creation — deduplicated
  for (const cr of customRoles) {
    steps.push(`${stepNum}. Create a custom role named "${cr.name}" with ${cr.permissions.length} permissions (see policy output for the full list) and the ${scopeName} as assignable scope.`);
    stepNum++;
    steps.push(`${stepNum}. Assign the custom role "${cr.name}" to the service principal.`);
    stepNum++;
  }

  // Multi-subscription: documented alternative
  if (hasMultiSub) {
    steps.push(`${stepNum}. Alternative documented by Infoblox: instead of the management group, repeat the role assignments in every subscription to be discovered (custom roles then need those subscriptions as assignable scopes).`);
    stepNum++;
  }

  // Final steps: Infoblox Portal, one step per credential option so their inputs stay apart
  steps.push(`${stepNum}. Finish the discovery configuration under Integrations > Discovery > Cloud: ${hasMultiSub
    ? 'set Account Preference to "Auto-Discover Multiple" for the multi-subscription discovery job and enter the target Subscription ID when the discovery wizard asks for it, apart from the credential fields'
    : 'keep Account Preference "Single"'}.`);
  stepNum++;
  steps.push(`${stepNum}. Credential option Client ID + Tenant ID: enter the Tenant ID${hasMultiSub ? '' : ' and the Subscription ID'}.`);
  stepNum++;
  steps.push(`${stepNum}. Credential option static credentials${hasMultiSub ? ' (Infoblox documents multi-subscription discovery with these)' : ''}: in the Infoblox Portal, create the credential under Configure > Administration > Credentials > Create > Microsoft Azure (Tenant ID, Client ID, Client Secret) and select it in the discovery configuration.`);

  return steps.join('\n');
}
