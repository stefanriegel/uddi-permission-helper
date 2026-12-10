/**
 * GCP permission data for UDDI Permission Scope Helper.
 *
 * Feature categories with custom permission lists and per-permission
 * rationale strings. All data sourced from the Infoblox Universal DDI
 * Admin Guide.
 *
 * GCP uses one custom role with granular permissions for least-privilege
 * access. The sole exception is multiProjectOrg, which uses the predefined
 * roles Infoblox documents (organizationViewer, folderViewer) and moves the
 * custom role to organization level, because a project-level custom role
 * cannot be granted on other projects.
 */

const assetDiscovery = {
  id: 'assetDiscovery',
  product: 'assetInsight',
  name: 'Asset Discovery',
  question: 'Discover VMs, disks, networking resources?',
  predefinedRoles: [],
  customPermissions: [
    'resourcemanager.projects.get',
    'compute.instances.list',
    'compute.disks.list',
    'compute.networks.list',
    'compute.subnetworks.list',
    'compute.firewalls.list',
    'compute.addresses.list',
    'compute.targetPools.list',
    'compute.instanceGroups.list',
    'compute.backendServices.list',
    'compute.backendBuckets.list',
    'compute.forwardingRules.list',
    'compute.networkEndpointGroups.list',
    'compute.routers.list',
    'compute.routes.list',
    'compute.targetHttpProxies.list',
    'compute.targetHttpsProxies.list',
    'compute.targetSslProxies.list',
    'compute.targetTcpProxies.list',
    'compute.urlMaps.list',
    'compute.healthChecks.list',
    'compute.sslCertificates.list',
    'compute.vpnGateways.list',
    'compute.vpnTunnels.list',
    'compute.targetVpnGateways.list',
    'container.clusters.list',
    'container.clusters.get'
  ],
  rationale: {
    'resourcemanager.projects.get': 'Retrieve project metadata and labels',
    'compute.instances.list': 'Enumerate VM instances for asset inventory',
    'compute.disks.list': 'Enumerate persistent disks across the project',
    'compute.networks.list': 'Enumerate VPC networks for topology mapping',
    'compute.subnetworks.list': 'Enumerate subnets within each VPC network',
    'compute.firewalls.list': 'Enumerate firewall rules for network access analysis',
    'compute.addresses.list': 'Enumerate reserved IP addresses in the project',
    'compute.targetPools.list': 'Enumerate target pools for network load balancers',
    'compute.instanceGroups.list': 'Enumerate instance groups for scaling and load balancing',
    'compute.backendServices.list': 'Enumerate backend services for load balancer topology',
    'compute.backendBuckets.list': 'Enumerate backend buckets for load balancer discovery',
    'compute.forwardingRules.list': 'Enumerate regional forwarding rules for load balancing',
    'compute.networkEndpointGroups.list': 'List network endpoint groups for serverless load balancing',
    'compute.routers.list': 'Enumerate Cloud Routers for dynamic routing discovery',
    'compute.routes.list': 'Enumerate custom routes for routing topology',
    'compute.targetHttpProxies.list': 'List HTTP proxy targets for load balancer routing',
    'compute.targetHttpsProxies.list': 'List HTTPS proxy targets for load balancer routing',
    'compute.targetSslProxies.list': 'List SSL proxy targets for load balancer routing',
    'compute.targetTcpProxies.list': 'List TCP proxy targets for load balancer routing',
    'compute.urlMaps.list': 'List URL maps for HTTP(S) load balancer routing rules',
    'compute.healthChecks.list': 'List health check configurations for load balancers',
    'compute.sslCertificates.list': 'Enumerate SSL certificates for HTTPS load balancers',
    'compute.vpnGateways.list': 'Enumerate HA VPN gateways',
    'compute.vpnTunnels.list': 'List VPN tunnels for site-to-site connectivity',
    'compute.targetVpnGateways.list': 'Enumerate classic VPN gateway targets',
    'container.clusters.list': 'Enumerate GKE clusters for Kubernetes asset discovery',
    'container.clusters.get': 'Retrieve GKE cluster details and configuration'
  }
};

const storageBuckets = {
  id: 'storageBuckets',
  product: 'assetInsight',
  name: 'Storage Buckets',
  question: 'Discover storage buckets and IAM policies?',
  predefinedRoles: [],
  customPermissions: [
    'storage.buckets.list',
    'storage.buckets.getIamPolicy'
  ],
  rationale: {
    'storage.buckets.list': 'Enumerate all Cloud Storage buckets in the project',
    'storage.buckets.getIamPolicy': 'Read bucket-level IAM policies for access analysis'
  }
};

const dnsReadOnly = {
  id: 'dnsReadOnly',
  product: 'ddi',
  name: 'DNS - Read-Only',
  question: 'Sync Cloud DNS zones?',
  subQuestion: 'Read-only',
  predefinedRoles: [],
  customPermissions: [
    'dns.managedZones.get',
    'dns.managedZones.list',
    'dns.resourceRecordSets.get',
    'dns.resourceRecordSets.list',
    'dns.policies.get',
    'dns.policies.list',
    'dns.projects.get',
    'compute.networks.get',
    'compute.networks.list'
  ],
  rationale: {
    'dns.managedZones.get': 'Retrieve managed zone configuration and metadata',
    'dns.managedZones.list': 'Enumerate Cloud DNS managed zones in the project',
    'dns.resourceRecordSets.get': 'Retrieve individual DNS record details',
    'dns.resourceRecordSets.list': 'Enumerate DNS records within managed zones',
    'dns.policies.get': 'Retrieve DNS server policy configuration for inbound discovery',
    'dns.policies.list': 'Enumerate DNS server policies for inbound discovery',
    'dns.projects.get': 'Read DNS project-level settings',
    'compute.networks.get': 'Retrieve VPC network details for DNS zone association',
    'compute.networks.list': 'Enumerate VPC networks for DNS discovery scope'
  }
};

const dnsReadWrite = {
  id: 'dnsReadWrite',
  product: 'ddi',
  name: 'DNS - Read-Write',
  question: 'Sync Cloud DNS zones?',
  subQuestion: 'Read-write (bidirectional)',
  predefinedRoles: [],
  customPermissions: [
    'dns.managedZones.get',
    'dns.managedZones.list',
    'dns.managedZones.create',
    'dns.managedZones.update',
    'dns.managedZones.delete',
    'dns.resourceRecordSets.get',
    'dns.resourceRecordSets.list',
    'dns.resourceRecordSets.create',
    'dns.resourceRecordSets.update',
    'dns.resourceRecordSets.delete',
    'dns.changes.create',
    'dns.changes.get',
    'dns.changes.list',
    'dns.policies.get',
    'dns.policies.list',
    'dns.projects.get',
    'dns.networks.bindPrivateDNSZone',
    'compute.networks.get',
    'compute.networks.list'
  ],
  rationale: {
    'dns.managedZones.get': 'Retrieve managed zone configuration and metadata',
    'dns.managedZones.list': 'Enumerate Cloud DNS managed zones in the project',
    'dns.managedZones.create': 'Create new managed zones for bidirectional DNS sync',
    'dns.managedZones.update': 'Modify managed zone configuration and DNSSEC settings',
    'dns.managedZones.delete': 'Remove managed zones when decommissioning',
    'dns.resourceRecordSets.get': 'Retrieve individual DNS record details',
    'dns.resourceRecordSets.list': 'Enumerate DNS records within managed zones',
    'dns.resourceRecordSets.create': 'Create DNS records in managed zones',
    'dns.resourceRecordSets.update': 'Modify existing DNS records in managed zones',
    'dns.resourceRecordSets.delete': 'Remove DNS records from managed zones',
    'dns.changes.create': 'Submit record set changes (Google requires it for every record create, update and delete)',
    'dns.changes.get': 'Check the status of a submitted record set change',
    'dns.changes.list': 'Enumerate record set changes of a managed zone',
    'dns.policies.get': 'Retrieve DNS server policy configuration for inbound discovery',
    'dns.policies.list': 'Enumerate DNS server policies for inbound discovery',
    'dns.projects.get': 'Read DNS project-level settings',
    'dns.networks.bindPrivateDNSZone': 'Bind private DNS zones to VPC networks',
    'compute.networks.get': 'Retrieve VPC network details for private zone binding',
    'compute.networks.list': 'Enumerate VPC networks for DNS zone association'
  }
};

const cloudForwardingInbound = {
  id: 'cloudForwardingInbound',
  product: 'ddi',
  name: 'Cloud Forwarding - Inbound',
  question: 'Manage DNS forwarding?',
  subQuestion: 'Inbound',
  predefinedRoles: [],
  customPermissions: [
    'dns.projects.get',
    'compute.networks.get',
    'compute.networks.list',
    'compute.addresses.list',
    'dns.networks.bindPrivateDNSPolicy',
    'dns.policies.get',
    'dns.policies.list',
    'dns.policies.create',
    'dns.policies.update',
    'dns.policies.delete'
  ],
  rationale: {
    'dns.projects.get': 'Read DNS project settings for policy configuration',
    'compute.networks.get': 'Retrieve VPC network details for DNS policy binding',
    'compute.networks.list': 'Enumerate VPC networks available for inbound forwarding',
    'compute.addresses.list': 'List reserved IP addresses for inbound resolver endpoints',
    'dns.networks.bindPrivateDNSPolicy': 'Bind DNS server policies to VPC networks for inbound forwarding',
    'dns.policies.get': 'Retrieve existing DNS policy configuration',
    'dns.policies.list': 'Enumerate DNS policies across the project',
    'dns.policies.create': 'Create new DNS server policies for inbound forwarding',
    'dns.policies.update': 'Modify DNS server policy settings',
    'dns.policies.delete': 'Remove DNS server policies when decommissioning'
  }
};

const cloudForwardingOutbound = {
  id: 'cloudForwardingOutbound',
  product: 'ddi',
  name: 'Cloud Forwarding - Outbound',
  question: 'Manage DNS forwarding?',
  subQuestion: 'Outbound',
  predefinedRoles: [],
  customPermissions: [
    'dns.projects.get',
    'compute.networks.get',
    'compute.networks.list',
    'dns.managedZones.get',
    'dns.managedZones.list',
    'dns.managedZones.create',
    'dns.managedZones.update',
    'dns.managedZones.delete',
    'dns.networks.bindPrivateDNSZone',
    'dns.resourceRecordSets.get',
    'dns.resourceRecordSets.list',
    'dns.resourceRecordSets.create',
    'dns.resourceRecordSets.update',
    'dns.resourceRecordSets.delete',
    'dns.changes.create',
    'dns.changes.get'
  ],
  rationale: {
    'dns.projects.get': 'Read DNS project settings for zone configuration',
    'compute.networks.get': 'Retrieve VPC network details for private zone binding',
    'compute.networks.list': 'Enumerate VPC networks available for outbound forwarding zones',
    'dns.managedZones.get': 'Retrieve managed zone configuration and metadata',
    'dns.managedZones.list': 'Enumerate Cloud DNS managed zones in the project',
    'dns.managedZones.create': 'Create private forwarding zones for outbound DNS resolution',
    'dns.managedZones.update': 'Modify forwarding zone configuration and target name servers',
    'dns.managedZones.delete': 'Remove forwarding zones when decommissioning',
    'dns.networks.bindPrivateDNSZone': 'Bind private DNS zones to VPC networks for outbound forwarding',
    'dns.resourceRecordSets.get': 'Retrieve individual DNS record details',
    'dns.resourceRecordSets.list': 'Enumerate DNS records within managed zones',
    'dns.resourceRecordSets.create': 'Create DNS records in managed zones',
    'dns.resourceRecordSets.update': 'Modify existing DNS records in managed zones',
    'dns.resourceRecordSets.delete': 'Remove DNS records from managed zones',
    'dns.changes.create': 'Submit record set changes (Google requires it for every record create, update and delete)',
    'dns.changes.get': 'Check the status of a submitted record set change'
  }
};

const internalRanges = {
  id: 'internalRanges',
  product: 'ddi',
  name: 'Internal Ranges',
  question: 'Manage GCP Internal Ranges (IPAM)?',
  predefinedRoles: [],
  customPermissions: [
    'networkconnectivity.internalRanges.get',
    'networkconnectivity.internalRanges.list',
    'networkconnectivity.internalRanges.create',
    'networkconnectivity.internalRanges.update',
    'networkconnectivity.internalRanges.delete',
    'networkconnectivity.internalRanges.getIamPolicy',
    'networkconnectivity.internalRanges.setIamPolicy',
    'networkconnectivity.locations.get',
    'networkconnectivity.locations.list',
    'networkconnectivity.operations.get',
    'networkconnectivity.operations.list',
    'networkconnectivity.operations.delete',
    'networkconnectivity.operations.cancel'
  ],
  rationale: {
    'networkconnectivity.internalRanges.get': 'Retrieve internal range allocation details',
    'networkconnectivity.internalRanges.list': 'Enumerate all internal ranges in the project',
    'networkconnectivity.internalRanges.create': 'Create new internal range allocations for IPAM',
    'networkconnectivity.internalRanges.update': 'Modify existing internal range configurations',
    'networkconnectivity.internalRanges.delete': 'Remove internal range allocations',
    'networkconnectivity.internalRanges.getIamPolicy': 'Read IAM policies on internal range resources',
    'networkconnectivity.internalRanges.setIamPolicy': 'Set IAM policies on internal range resources',
    'networkconnectivity.locations.get': 'Retrieve Network Connectivity Center location details',
    'networkconnectivity.locations.list': 'Enumerate available Network Connectivity Center locations',
    'networkconnectivity.operations.get': 'Check status of long-running internal range operations',
    'networkconnectivity.operations.list': 'Enumerate pending operations on internal ranges',
    'networkconnectivity.operations.delete': 'Remove completed operation records',
    'networkconnectivity.operations.cancel': 'Cancel in-progress internal range operations'
  }
};

const monitoringStats = {
  id: 'monitoringStats',
  name: 'Monitoring Stats',
  product: 'assetInsight',
  question: 'Discover VM monitoring metrics and alerts?',
  predefinedRoles: [],
  customPermissions: [
    'monitoring.alertPolicies.list',
    'monitoring.groups.list',
    'monitoring.metricDescriptors.list',
    'monitoring.timeSeries.list'
  ],
  rationale: {
    'monitoring.alertPolicies.list': 'Enumerate monitoring alert policies for inventory',
    'monitoring.groups.list': 'List monitoring groups for resource grouping',
    'monitoring.metricDescriptors.list': 'Enumerate available metric types for VM monitoring',
    'monitoring.timeSeries.list': 'Read time series data for VM monitoring stats'
  }
};

const multiProjectOrg = {
  id: 'multiProjectOrg',
  product: 'both',
  name: 'Multi-Project / Organization',
  question: 'Discover across projects/folders/org?',
  predefinedRoles: [
    { role: 'roles/resourcemanager.organizationViewer', scope: 'organization' },
    // Organization level, like the custom role: bound on one folder it could
    // not list sibling folders or projects directly under the organization
    { role: 'roles/resourcemanager.folderViewer', scope: 'organization' }
  ],
  // The two predefined roles already hold the resource manager permissions
  customPermissions: [],
  rationale: {
    'roles/resourcemanager.organizationViewer': 'Read-only access to the organization node for cross-project discovery',
    'roles/resourcemanager.folderViewer': 'Read-only access to folder hierarchy for project enumeration'
  }
};

/**
 * All GCP feature categories for the UDDI Permission Scope Helper.
 *
 * Keys are feature IDs, values contain customPermissions and per-permission
 * rationale. All features use custom permissions only. The sole exception
 * is multiProjectOrg, which uses predefined roles (organizationViewer,
 * folderViewer) at organization level and moves the custom role there too.
 *
 * DNS and Cloud Forwarding have sub-feature variants as separate entries.
 * Cloud Forwarding "Both" is not a separate entry — when both inbound and
 * outbound are selected, the generator functions merge and deduplicate to
 * 23 combined permissions.
 */
export const GCP_FEATURES = {
  assetDiscovery,
  storageBuckets,
  dnsReadOnly,
  dnsReadWrite,
  cloudForwardingInbound,
  cloudForwardingOutbound,
  internalRanges,
  monitoringStats,
  multiProjectOrg
};

/**
 * Collect and deduplicate predefined roles from selected GCP features.
 *
 * Deduplicates by role string using a Map so that each predefined role
 * appears only once in the output regardless of how many features include it.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {Array<{role: string, scope: string}>} Deduplicated predefined roles
 */
export function getGcpRoles(selectedFeatureIds) {
  const roleMap = new Map();
  for (const id of selectedFeatureIds) {
    const feature = GCP_FEATURES[id];
    if (feature && Array.isArray(feature.predefinedRoles)) {
      for (const r of feature.predefinedRoles) {
        if (!roleMap.has(r.role)) {
          roleMap.set(r.role, { role: r.role, scope: r.scope });
        }
      }
    }
  }
  return [...roleMap.values()];
}

/**
 * Collect and deduplicate custom permissions from selected GCP features.
 *
 * Merges customPermissions arrays across all selected features, removes
 * duplicates using a Set, and returns a sorted array.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {string[]} Sorted, deduplicated custom permission strings
 */
export function getGcpCustomPermissions(selectedFeatureIds) {
  const permSet = new Set();
  for (const id of selectedFeatureIds) {
    const feature = GCP_FEATURES[id];
    if (feature && Array.isArray(feature.customPermissions)) {
      for (const p of feature.customPermissions) {
        permSet.add(p);
      }
    }
  }
  return [...permSet].sort();
}


/** Name suggested for a customer-created service account (static credentials). */
const GCP_SERVICE_ACCOUNT_ID = 'infoblox-uddi';
/** Service account member string for gcloud commands (shell variable). */
const GCP_SERVICE_ACCOUNT_MEMBER = 'serviceAccount:${SA_EMAIL}';
/** Shell variables of the gcloud script: name, comment, example value. */
const GCP_CLI_VARIABLES = [
  ['PROJECT_ID', 'ID of the GCP project to discover', 'your-project-id'],
  ['ORGANIZATION_ID', 'Numeric ID of the organization to discover (see: gcloud organizations list)', '123456789012'],
  ['FOLDER_ID', 'Numeric ID of the folder to discover', '123456789012']
];
/** How to narrow organization-level bindings to one folder. */
const gcpFolderHint = customRole =>
  `grant roles/resourcemanager.folderViewer${customRole ? ' and the custom role' : ''} on that folder and leave out roles/resourcemanager.organizationViewer`;

/**
 * Describe the single custom role that holds the custom permissions.
 *
 * With multiProjectOrg the role is created and bound at organization level:
 * a project-level custom role cannot be granted on other projects, so the
 * discovery permissions would only work in one project.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {{scope: string, roleId: string, title: string, permissions: string[]}|null}
 *   The custom role, or null when no custom permissions are selected
 */
export function getGcpCustomRole(selectedFeatureIds) {
  const permissions = getGcpCustomPermissions(selectedFeatureIds);
  if (permissions.length === 0) return null;

  if (selectedFeatureIds.includes('multiProjectOrg')) {
    return {
      scope: 'organization',
      roleId: 'infobloxUddiOrgCustom',
      title: 'Infoblox UDDI Organization Custom Role',
      // folderViewer is bound at the same level and already grants this one
      permissions: permissions.filter(p => p !== 'resourcemanager.projects.get')
    };
  }
  return {
    scope: 'project',
    roleId: 'infobloxUddiCustom',
    title: 'Infoblox UDDI Custom Role',
    permissions
  };
}

/**
 * Generate gcloud CLI commands for the selected GCP features.
 *
 * A bash script, wrapped in a subshell with "set -euo pipefail": assigns the shell variables it uses (service account email:
 * the Infoblox one shown in the portal, or as marked alternative a
 * self-created one), binds the predefined roles (organization level for
 * multiProjectOrg), then creates and binds the custom role at project level,
 * or at organization level when multiProjectOrg is selected. Command blocks
 * are separated by a blank line.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {string} bash script with gcloud CLI commands
 */
export function generateGcpPolicy(selectedFeatureIds) {
  const roles = getGcpRoles(selectedFeatureIds);
  const customRole = getGcpCustomRole(selectedFeatureIds);

  if (roles.length === 0 && !customRole) {
    return '';
  }

  const parts = [];

  // Predefined role bindings
  const projectRoles = roles.filter(r => r.scope === 'project');
  const orgRoles = roles.filter(r => r.scope === 'organization');
  const folderRoles = roles.filter(r => r.scope === 'folder');

  for (const r of projectRoles) {
    parts.push(`gcloud projects add-iam-policy-binding "\${PROJECT_ID}" \\
  --member="${GCP_SERVICE_ACCOUNT_MEMBER}" \\
  --role="${r.role}"`);
  }

  if (orgRoles.length > 0) {
    parts.push(`# The bindings below cover the whole organization. To limit discovery to one
# folder, ${gcpFolderHint(customRole)}:
#   gcloud resource-manager folders add-iam-policy-binding <FOLDER_ID> --member=... --role=...`);
  }

  for (const r of orgRoles) {
    parts.push(`gcloud organizations add-iam-policy-binding "\${ORGANIZATION_ID}" \\
  --member="${GCP_SERVICE_ACCOUNT_MEMBER}" \\
  --role="${r.role}"`);
  }

  for (const r of folderRoles) {
    parts.push(`gcloud resource-manager folders add-iam-policy-binding "\${FOLDER_ID}" \\
  --member="${GCP_SERVICE_ACCOUNT_MEMBER}" \\
  --role="${r.role}"`);
  }

  // Custom role creation and binding
  if (customRole) {
    const permList = customRole.permissions.join(',');
    if (customRole.scope === 'organization') {
      parts.push(`gcloud iam roles create ${customRole.roleId} \\
  --organization="\${ORGANIZATION_ID}" \\
  --title="${customRole.title}" \\
  --permissions="${permList}"`);

      parts.push(`gcloud organizations add-iam-policy-binding "\${ORGANIZATION_ID}" \\
  --member="${GCP_SERVICE_ACCOUNT_MEMBER}" \\
  --role="organizations/\${ORGANIZATION_ID}/roles/${customRole.roleId}"`);
    } else {
      parts.push(`gcloud iam roles create ${customRole.roleId} \\
  --project="\${PROJECT_ID}" \\
  --title="${customRole.title}" \\
  --permissions="${permList}"`);

      parts.push(`gcloud projects add-iam-policy-binding "\${PROJECT_ID}" \\
  --member="${GCP_SERVICE_ACCOUNT_MEMBER}" \\
  --role="projects/\${PROJECT_ID}/roles/${customRole.roleId}"`);
    }
  }

  // Script header: assign only the shell variables the commands use
  const commands = parts.join('\n\n');
  // Subshell: customers paste this into an interactive shell, where a
  // top-level "set -e" would close their terminal on the first failed step
  const header = ['# Runs in a subshell: a failed step stops the script without closing your terminal.\n(\nset -euo pipefail'];
  for (const [name, comment, example] of GCP_CLI_VARIABLES) {
    if (commands.includes(`\${${name}}`)) {
      header.push(`# ${comment}\n${name}="${example}"`);
    }
  }
  header.push(`# Service Account Email shown in the Infoblox Portal (Type of Access
# "Service Account ID + Project ID"). No key is needed.
# Alternative (static credentials): create your own service account, put its
# email here and upload a JSON key for it in the Infoblox Portal:
#   gcloud iam service-accounts create ${GCP_SERVICE_ACCOUNT_ID} --project=<YOUR_PROJECT> --display-name="Infoblox Universal DDI"
SA_EMAIL="service-account-email-from-the-infoblox-portal"`);

  return [...header, commands, ')'].join('\n\n');
}

/**
 * Generate Terraform HCL for the selected GCP features.
 *
 * Self-contained: declares every variable it references. The bindings use
 * var.service_account_email (the Infoblox service account shown in the
 * portal, or a self-created one). Produces google_organization_iam_member /
 * google_folder_iam_member blocks for predefined roles and one custom role
 * with its binding, at project level or (with multiProjectOrg) at
 * organization level.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {string} Terraform HCL string
 */
export function generateGcpTerraform(selectedFeatureIds) {
  const roles = getGcpRoles(selectedFeatureIds);
  const customRole = getGcpCustomRole(selectedFeatureIds);

  if (roles.length === 0 && !customRole) {
    return '';
  }

  const member = '"serviceAccount:${var.service_account_email}"';
  const parts = [];

  // Predefined role bindings
  const projectRoles = roles.filter(r => r.scope === 'project');
  const orgRoles = roles.filter(r => r.scope === 'organization');
  const folderRoles = roles.filter(r => r.scope === 'folder');

  parts.push(`variable "service_account_email" {
  description = "Service Account Email shown in the Infoblox Portal, or the email of your own service account"
  type        = string
}`);

  if (projectRoles.length > 0 || (customRole && customRole.scope === 'project')) {
    parts.push(`variable "project_id" {
  description = "ID of the project to discover"
  type        = string
}`);
  }

  if (orgRoles.length > 0 || (customRole && customRole.scope === 'organization')) {
    parts.push(`variable "organization_id" {
  description = "Numeric ID of the organization to discover"
  type        = string
}`);
  }

  if (folderRoles.length > 0) {
    parts.push(`variable "folder_id" {
  description = "Folder to discover, for example folders/123456789012"
  type        = string
}`);
  }

  for (const r of projectRoles) {
    const safeName = r.role.replace('roles/', '').replace(/\./g, '_');
    parts.push(`resource "google_project_iam_member" "infoblox_uddi_${safeName}" {
  project = var.project_id
  role    = "${r.role}"
  member  = ${member}
}`);
  }

  if (orgRoles.length > 0) {
    parts.push(`# The bindings below cover the whole organization. To limit discovery to one
# folder, ${gcpFolderHint(customRole)}
# (google_folder_iam_member with folder = "folders/<FOLDER_ID>").`);
  }

  for (const r of orgRoles) {
    const safeName = r.role.replace('roles/', '').replace(/\./g, '_');
    parts.push(`resource "google_organization_iam_member" "infoblox_uddi_${safeName}" {
  org_id = var.organization_id
  role   = "${r.role}"
  member = ${member}
}`);
  }

  for (const r of folderRoles) {
    const safeName = r.role.replace('roles/', '').replace(/\./g, '_');
    parts.push(`resource "google_folder_iam_member" "infoblox_uddi_${safeName}" {
  folder = var.folder_id
  role   = "${r.role}"
  member = ${member}
}`);
  }

  // Custom role + binding
  if (customRole) {
    const permsHcl = customRole.permissions.map(p => `    "${p}"`).join(',\n');
    if (customRole.scope === 'organization') {
      parts.push(`resource "google_organization_iam_custom_role" "infoblox_uddi_org_custom" {
  org_id      = var.organization_id
  role_id     = "${customRole.roleId}"
  title       = "${customRole.title}"
  description = "Infoblox Universal DDI - Custom permissions for organization-wide discovery"
  permissions = [
${permsHcl}
  ]
}

resource "google_organization_iam_member" "infoblox_uddi_org_custom" {
  org_id = var.organization_id
  role   = google_organization_iam_custom_role.infoblox_uddi_org_custom.id
  member = ${member}
}`);
    } else {
      parts.push(`resource "google_project_iam_custom_role" "infoblox_uddi_custom" {
  project     = var.project_id
  role_id     = "${customRole.roleId}"
  title       = "${customRole.title}"
  description = "Infoblox Universal DDI - Combined custom permissions"
  permissions = [
${permsHcl}
  ]
}

resource "google_project_iam_member" "infoblox_uddi_custom" {
  project = var.project_id
  role    = google_project_iam_custom_role.infoblox_uddi_custom.id
  member  = ${member}
}`);
    }
  }

  return parts.join('\n\n');
}

/**
 * Generate a numbered step-by-step setup guide for the selected GCP features.
 *
 * Starts with API enablement and the service account to use, includes
 * predefined role binding steps, the custom role step (organization level
 * for multiProjectOrg), and ends with Infoblox Portal configuration.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from GCP_FEATURES
 * @returns {string} Plain text guide with numbered steps
 */
export function generateGcpGuide(selectedFeatureIds) {
  const roles = getGcpRoles(selectedFeatureIds);
  const customRole = getGcpCustomRole(selectedFeatureIds);

  if (roles.length === 0 && !customRole) {
    return '';
  }

  const steps = [];
  let stepNum = 1;

  // Step 1: Enable required APIs
  const apiList = [];
  for (const id of selectedFeatureIds) {
    const feature = GCP_FEATURES[id];
    if (feature && feature.customPermissions.some(p => p.startsWith('compute.'))) apiList.push('compute.googleapis.com');
    if (id === 'assetDiscovery') { apiList.push('container.googleapis.com'); apiList.push('cloudresourcemanager.googleapis.com'); }
    if (id === 'storageBuckets') apiList.push('storage.googleapis.com');
    if (id === 'dnsReadOnly' || id === 'dnsReadWrite' || id === 'cloudForwardingInbound' || id === 'cloudForwardingOutbound') apiList.push('dns.googleapis.com');
    if (id === 'monitoringStats') apiList.push('monitoring.googleapis.com');
    if (id === 'internalRanges') apiList.push('networkconnectivity.googleapis.com');
    if (id === 'multiProjectOrg') apiList.push('cloudresourcemanager.googleapis.com');
  }
  const uniqueApis = [...new Set(apiList)];
  if (uniqueApis.length > 0) {
    steps.push(`${stepNum}. Enable the required APIs in the GCP Console (APIs & Services > Enable APIs) or via gcloud: gcloud services enable ${uniqueApis.join(' ')} --project=PROJECT_ID. The APIs must be enabled in every project that Infoblox discovers: repeat the command for each project.`);
    stepNum++;
  }

  // Step 2: Service account to grant access to
  steps.push(`${stepNum}. In the Infoblox Portal, start the Google Cloud Platform discovery configuration with Type of Access "Service Account ID + Project ID" and copy the Service Account Email shown there. Grant the roles in the following steps to this service account; no key is needed. Alternative (static credentials): create your own service account named "${GCP_SERVICE_ACCOUNT_ID}" under IAM & Admin > Service Accounts and use it instead.`);
  stepNum++;

  // Predefined role bindings
  const projectRoles = roles.filter(r => r.scope === 'project');
  const orgRoles = roles.filter(r => r.scope === 'organization');
  const folderRoles = roles.filter(r => r.scope === 'folder');

  if (projectRoles.length > 0) {
    const roleNames = projectRoles.map(r => `"${r.role}"`).join(', ');
    steps.push(`${stepNum}. Navigate to IAM & Admin > IAM. Click "Grant Access", add the service account, and assign the following predefined roles: ${roleNames}.`);
    stepNum++;
  }

  // Org-level bindings
  if (orgRoles.length > 0) {
    const roleNames = orgRoles.map(r => `"${r.role}"`).join(', ');
    steps.push(`${stepNum}. At the organization level in IAM & Admin > IAM, grant the service account the following roles: ${roleNames}. This covers the whole organization. To limit discovery to one folder, ${gcpFolderHint(customRole)}.`);
    stepNum++;
  }

  // Folder-level bindings
  if (folderRoles.length > 0) {
    const roleNames = folderRoles.map(r => `"${r.role}"`).join(', ');
    steps.push(`${stepNum}. At the target folder level in IAM & Admin > IAM, grant the service account the following roles: ${roleNames}.`);
    stepNum++;
  }

  // Custom role creation and binding
  if (customRole && customRole.scope === 'organization') {
    steps.push(`${stepNum}. At the organization level, navigate to IAM & Admin > Roles and create an organization-scoped custom role named "${customRole.title}" (ID "${customRole.roleId}") with the following ${customRole.permissions.length} permissions: ${customRole.permissions.join(', ')}.`);
    stepNum++;

    steps.push(`${stepNum}. At the organization level in IAM & Admin > IAM, grant the service account the organization custom role created in the previous step (or on the folder, if you limited discovery to one folder).`);
    stepNum++;
  } else if (customRole) {
    steps.push(`${stepNum}. Navigate to IAM & Admin > Roles and click "Create Role". Name it "${customRole.title}" (ID "${customRole.roleId}") and add the following ${customRole.permissions.length} permissions: ${customRole.permissions.join(', ')}.`);
    stepNum++;

    steps.push(`${stepNum}. Navigate to IAM & Admin > IAM. Click "Grant Access", add the service account, and assign the project-level custom role created in the previous step.`);
    stepNum++;
  }

  // Service account credentials (only for a self-created service account)
  steps.push(`${stepNum}. Only if you created your own service account: navigate to IAM & Admin > Service Accounts, select the account, go to Keys > Add Key > Create new key (JSON) and store the key file securely. Upload it under System > Administration > Credentials > Create > Google Cloud Platform (Service Account File).`);
  stepNum++;

  // Asset types this role cannot read must be excluded from discovery
  const granted = getGcpCustomPermissions(selectedFeatureIds);
  const excluded = [];
  if (!granted.some(p => p.startsWith('container.'))) excluded.push('Kubernetes');
  if (!granted.some(p => p.startsWith('networkconnectivity.internalRanges.'))) excluded.push('Internal Ranges');
  const runsAssetInventory = selectedFeatureIds.some(id => GCP_FEATURES[id]?.product === 'assetInsight');
  if (runsAssetInventory && excluded.length > 0) {
    steps.push(`${stepNum}. In the discovery configuration, open Discovery Scope > Manage and exclude ${excluded.join(' and ')}: the permissions granted above do not cover these asset types.`);
    stepNum++;
  }

  // Final step: Infoblox Portal
  const scopeHint = selectedFeatureIds.includes('multiProjectOrg')
    ? ' Then select the folders and projects to discover in the discovery wizard.'
    : '';
  steps.push(`${stepNum}. In the Infoblox Portal, finish the discovery configuration: enter the Project ID of the GCP project to discover (with your own service account, also select the credentials created from your key file).${scopeHint}`);

  return steps.join('\n');
}
