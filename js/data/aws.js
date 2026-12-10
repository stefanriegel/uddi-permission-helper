/**
 * AWS permission data for UDDI Permission Scope Helper.
 *
 * AWS IAM permission data, Terraform HCL templates, setup guides, and
 * per-action rationale strings. The read-only statements are sourced
 * from the Infoblox AWS Least Privilege IAM Permissions article; each
 * capability gets only the statements of its asset categories.
 */

export const AWS_READ_ONLY_POLICY_STATEMENTS = [
  {
    Sid: 'S3BucketMetadataReadOnly',
    Effect: 'Allow',
    Action: [
      's3:ListAllMyBuckets',
      's3:GetBucketLocation',
      's3:GetBucketWebsite',
      's3:GetBucketPublicAccessBlock',
      's3:GetBucketAcl',
      's3:GetBucketPolicy',
      's3:GetBucketPolicyStatus'
    ],
    Resource: '*'
  },
  {
    Sid: 'VPCSubnetRouteReadOnly',
    Effect: 'Allow',
    Action: [
      'ec2:DescribeRegions',
      'ec2:DescribeVpcs',
      'ec2:DescribeVpcAttribute',
      'ec2:DescribeVpcPeeringConnections',
      'ec2:DescribeSubnets',
      'ec2:DescribeRouteTables',
      'ec2:DescribeAvailabilityZones',
      'ec2:DescribeManagedPrefixLists',
      'ec2:DescribeInternetGateways',
      'ec2:DescribeEgressOnlyInternetGateways',
      'ec2:DescribeNatGateways',
      'ec2:DescribeTransitGateways',
      'ec2:DescribeTransitGatewayVpcAttachments',
      'ec2:DescribeTransitGatewayPeeringAttachments',
      'ec2:DescribeAddresses',
      'ec2:DescribeNetworkAcls',
      'ec2:DescribeNetworkInterfaces',
      'ec2:DescribeVpcEndpoints',
      'ec2:DescribeVpnConnections',
      'ec2:DescribeVpnGateways',
      'ec2:DescribeCustomerGateways'
    ],
    Resource: '*'
  },
  {
    Sid: 'IPAMReadOnly',
    Effect: 'Allow',
    Action: [
      'ec2:DescribeIpams',
      'ec2:DescribeIpamPools',
      'ec2:DescribeIpamScopes',
      'ec2:DescribeIpamResourceDiscoveries',
      'ec2:GetIpamPoolCidrs',
      'ec2:GetIpamPoolAllocations',
      'ec2:GetIpamResourceCidrs'
    ],
    Resource: '*'
  },
  {
    Sid: 'SecurityGroupReadOnly',
    Effect: 'Allow',
    Action: [
      'ec2:DescribeSecurityGroups',
      'ec2:DescribeSecurityGroupRules',
      'ec2:DescribeSecurityGroupReferences',
      'ec2:DescribeStaleSecurityGroups',
      'ec2:DescribeInstances'
    ],
    Resource: '*'
  },
  {
    Sid: 'StorageVolumeReadOnly',
    Effect: 'Allow',
    Action: [
      'ec2:DescribeVolumes',
      'ec2:DescribeVolumeStatus',
      'ec2:DescribeSnapshots',
      'ec2:DescribeSnapshotAttribute'
    ],
    Resource: '*'
  },
  {
    Sid: 'LoadBalancerReadOnly',
    Effect: 'Allow',
    Action: [
      'elasticloadbalancing:DescribeLoadBalancers',
      'elasticloadbalancing:DescribeLoadBalancerAttributes',
      'elasticloadbalancing:DescribeListeners',
      'elasticloadbalancing:DescribeRules',
      'elasticloadbalancing:DescribeTargetGroups',
      'elasticloadbalancing:DescribeTargetHealth'
    ],
    Resource: '*'
  },
  {
    Sid: 'DirectConnectReadOnly',
    Effect: 'Allow',
    Action: [
      'directconnect:DescribeDirectConnectGateways',
      'directconnect:DescribeDirectConnectGatewayAttachments',
      'directconnect:DescribeConnections',
      'directconnect:DescribeVirtualInterfaces'
    ],
    Resource: '*'
  },
  {
    Sid: 'CloudWatchReadOnly',
    Effect: 'Allow',
    Action: [
      'cloudwatch:ListMetrics',
      'cloudwatch:GetMetricStatistics',
      'cloudwatch:GetMetricData'
    ],
    Resource: '*'
  },
  {
    Sid: 'Route53ReadOnly',
    Effect: 'Allow',
    Action: [
      'route53:GetHostedZone',
      'route53:ListHostedZones',
      'route53:ListResourceRecordSets',
      'route53:ListTagsForResources',
      'route53:ListQueryLoggingConfigs',
      'route53:GetHealthCheck',
      'route53:ListHealthChecks'
    ],
    Resource: '*'
  },
  {
    Sid: 'Route53ResolverReadOnly',
    Effect: 'Allow',
    Action: [
      'route53resolver:ListResolverEndpoints',
      'route53resolver:ListResolverEndpointIpAddresses',
      'route53resolver:ListResolverRules',
      'route53resolver:ListResolverRuleAssociations'
    ],
    Resource: '*'
  }
];

export const AWS_SHARED_READ_ONLY_ACTIONS = [
  ...new Set(AWS_READ_ONLY_POLICY_STATEMENTS.flatMap(statement => statement.Action))
].sort();

const vpcIpamDiscovery = {
  id: 'vpcIpamDiscovery',
  product: 'assetInsight',
  name: 'VPC/IPAM Discovery',
  question: 'Discover VPCs, subnets, IP address management?',
  actions: [
    'ec2:DescribeVpcs',
    'ec2:DescribeSubnets',
    'ec2:DescribeAddresses',
    'ec2:DescribeRouteTables',
    'ec2:DescribeInternetGateways',
    'ec2:DescribeEgressOnlyInternetGateways',
    'ec2:DescribeNatGateways',
    'ec2:DescribeCustomerGateways',
    'ec2:DescribeVpnGateways',
    'ec2:DescribeVpnConnections',
    'ec2:DescribeVpcEndpoints',
    'ec2:DescribeVpcPeeringConnections',
    'ec2:DescribeTransitGateways',
    'ec2:DescribeTransitGatewayVpcAttachments',
    'ec2:DescribeTransitGatewayPeeringAttachments',
    'ec2:DescribeIpams',
    'ec2:DescribeIpamScopes',
    'ec2:DescribeIpamPools',
    'ec2:GetIpamPoolAllocations',
    'ec2:GetIpamPoolCidrs',
    'directconnect:DescribeDirectConnectGateways'
  ],
  rationale: {
    'ec2:DescribeVpcAttribute': 'Read VPC DNS attributes for network topology mapping',
    'ec2:DescribeNetworkAcls': 'Read network ACLs for network topology mapping',
    'ec2:DescribeManagedPrefixLists': 'Resolve prefix lists referenced by route tables',
    'ec2:DescribeIpamResourceDiscoveries': 'Read the IPAM resource discovery configuration',
    'ec2:GetIpamResourceCidrs': 'Read resource-level CIDRs tracked by AWS IPAM',
    'directconnect:DescribeDirectConnectGatewayAttachments': 'List Direct Connect gateway attachments for hybrid topology',
    'directconnect:DescribeConnections': 'List Direct Connect connections for hybrid topology',
    'directconnect:DescribeVirtualInterfaces': 'List Direct Connect virtual interfaces for hybrid topology',
    'ec2:DescribeVpcs': 'List VPCs for network topology discovery',
    'ec2:DescribeSubnets': 'Enumerate subnets within each VPC',
    'ec2:DescribeAddresses': 'Discover Elastic IP allocations',
    'ec2:DescribeRouteTables': 'Map routing paths between subnets and gateways',
    'ec2:DescribeInternetGateways': 'Identify internet-facing VPC attachments',
    'ec2:DescribeEgressOnlyInternetGateways': 'Detect IPv6 egress-only gateways',
    'ec2:DescribeNatGateways': 'Discover NAT gateways for private subnet egress',
    'ec2:DescribeCustomerGateways': 'List on-premises VPN endpoints',
    'ec2:DescribeVpnGateways': 'Identify AWS-side VPN gateway resources',
    'ec2:DescribeVpnConnections': 'Enumerate site-to-site VPN tunnels',
    'ec2:DescribeVpcEndpoints': 'Discover VPC endpoints for AWS services',
    'ec2:DescribeVpcPeeringConnections': 'Map VPC peering relationships',
    'ec2:DescribeTransitGateways': 'List transit gateways for multi-VPC routing',
    'ec2:DescribeTransitGatewayVpcAttachments': 'Identify VPCs attached to transit gateways',
    'ec2:DescribeTransitGatewayPeeringAttachments': 'Discover cross-region transit gateway peering',
    'ec2:DescribeIpams': 'List IPAM instances for IP address management',
    'ec2:DescribeIpamScopes': 'Enumerate IPAM scopes (public and private)',
    'ec2:DescribeIpamPools': 'List IPAM pools and their CIDR allocations',
    'ec2:GetIpamPoolAllocations': 'Retrieve individual IP allocations within pools',
    'ec2:GetIpamPoolCidrs': 'Get CIDR blocks provisioned to IPAM pools',
    'directconnect:DescribeDirectConnectGateways': 'Discover Direct Connect gateways for hybrid connectivity'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_vpc_ipam_discovery" {
  name        = "InfobloxUDDI-VpcIpamDiscovery"
  description = "Infoblox Universal DDI - VPC and IPAM discovery permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "ec2:DescribeVpcs",
          "ec2:DescribeSubnets",
          "ec2:DescribeAddresses",
          "ec2:DescribeRouteTables",
          "ec2:DescribeInternetGateways",
          "ec2:DescribeEgressOnlyInternetGateways",
          "ec2:DescribeNatGateways",
          "ec2:DescribeCustomerGateways",
          "ec2:DescribeVpnGateways",
          "ec2:DescribeVpnConnections",
          "ec2:DescribeVpcEndpoints",
          "ec2:DescribeVpcPeeringConnections",
          "ec2:DescribeTransitGateways",
          "ec2:DescribeTransitGatewayVpcAttachments",
          "ec2:DescribeTransitGatewayPeeringAttachments",
          "ec2:DescribeIpams",
          "ec2:DescribeIpamScopes",
          "ec2:DescribeIpamPools",
          "ec2:GetIpamPoolAllocations",
          "ec2:GetIpamPoolCidrs",
          "directconnect:DescribeDirectConnectGateways"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-VpcIpamDiscovery".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const ec2Networking = {
  id: 'ec2Networking',
  product: 'assetInsight',
  name: 'EC2 & Networking',
  question: 'EC2 instances, network interfaces, security groups, load balancers?',
  actions: [
    'ec2:DescribeInstances',
    'ec2:DescribeVolumes',
    'ec2:DescribeNetworkInterfaces',
    'ec2:DescribeSecurityGroups',
    'elasticloadbalancing:DescribeLoadBalancers',
    'elasticloadbalancing:DescribeListeners',
    'elasticloadbalancing:DescribeTargetGroups',
    'elasticloadbalancing:DescribeTargetHealth'
  ],
  rationale: {
    'ec2:DescribeSecurityGroupRules': 'Read security group rules to find coverage gaps',
    'ec2:DescribeSecurityGroupReferences': 'Find security groups referenced across VPC peerings',
    'ec2:DescribeStaleSecurityGroups': 'Detect stale and orphaned security group rules',
    'ec2:DescribeVolumeStatus': 'Read EBS volume status for unattached volume detection',
    'ec2:DescribeSnapshots': 'Discover EBS snapshots to find orphaned ones',
    'ec2:DescribeSnapshotAttribute': 'Read snapshot attributes for orphaned snapshot detection',
    'elasticloadbalancing:DescribeLoadBalancerAttributes': 'Read load balancer attributes to detect orphaned load balancers',
    'elasticloadbalancing:DescribeRules': 'Read listener routing rules',
    'cloudwatch:ListMetrics': 'List resource metrics for zombie asset confidence scoring',
    'cloudwatch:GetMetricStatistics': 'Read utilisation statistics for zombie asset confidence scoring',
    'cloudwatch:GetMetricData': 'Read utilisation data for zombie asset confidence scoring',
    'ec2:DescribeInstances': 'List EC2 instances for asset inventory',
    'ec2:DescribeVolumes': 'Discover EBS volumes attached to instances',
    'ec2:DescribeNetworkInterfaces': 'Enumerate ENIs and their IP assignments',
    'ec2:DescribeSecurityGroups': 'Map security group rules for network access analysis',
    'elasticloadbalancing:DescribeLoadBalancers': 'List ALB/NLB/CLB load balancers',
    'elasticloadbalancing:DescribeListeners': 'Discover listener configurations on load balancers',
    'elasticloadbalancing:DescribeTargetGroups': 'Enumerate target groups and their health check settings',
    'elasticloadbalancing:DescribeTargetHealth': 'Check registered target health status'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_ec2_networking" {
  name        = "InfobloxUDDI-Ec2Networking"
  description = "Infoblox Universal DDI - EC2 and networking discovery permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "ec2:DescribeInstances",
          "ec2:DescribeVolumes",
          "ec2:DescribeNetworkInterfaces",
          "ec2:DescribeSecurityGroups",
          "elasticloadbalancing:DescribeLoadBalancers",
          "elasticloadbalancing:DescribeListeners",
          "elasticloadbalancing:DescribeTargetGroups",
          "elasticloadbalancing:DescribeTargetHealth"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-Ec2Networking".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const s3BucketVisibility = {
  id: 's3BucketVisibility',
  product: 'assetInsight',
  name: 'S3 Bucket Visibility',
  question: 'Detect dangling DNS or publicly accessible buckets?',
  actions: [
    's3:ListAllMyBuckets',
    's3:GetBucketPolicy',
    's3:GetBucketPublicAccessBlock',
    'route53:ListHostedZones',
    'route53:ListResourceRecordSets'
  ],
  rationale: {
    'route53:ListHostedZones': 'List hosted zones to correlate DNS records with buckets (dangling DNS detection)',
    'route53:ListResourceRecordSets': 'Read DNS records that point to S3 buckets (dangling DNS detection)',
    's3:GetBucketLocation': 'Read the region of each bucket',
    's3:GetBucketAcl': 'Read bucket ACLs for exposure detection',
    's3:GetBucketPolicyStatus': 'Check whether a bucket policy makes the bucket public',
    's3:GetBucketWebsite': 'Read website configuration for dangling DNS detection',
    's3:ListAllMyBuckets': 'Enumerate all S3 buckets in the account',
    's3:GetBucketPolicy': 'Read bucket policies to identify public access configurations',
    's3:GetBucketPublicAccessBlock': 'Check public access block settings for security posture'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_s3_bucket_visibility" {
  name        = "InfobloxUDDI-S3BucketVisibility"
  description = "Infoblox Universal DDI - S3 bucket visibility permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:ListAllMyBuckets",
          "s3:GetBucketPolicy",
          "s3:GetBucketPublicAccessBlock"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-S3BucketVisibility".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const dnsRoute53ReadOnly = {
  id: 'dnsRoute53ReadOnly',
  product: 'ddi',
  name: 'DNS (Route 53) - Read-Only',
  question: 'Sync DNS zones?',
  subQuestion: 'Read-only',
  actions: [
    'route53:GetHostedZone',
    'route53:ListHostedZones',
    'route53:ListResourceRecordSets',
    'route53:ListTagsForResources',
    'route53:ListQueryLoggingConfigs',
    'route53:GetHealthCheck',
    'route53:ListHealthChecks'
  ],
  rationale: {
    'route53:GetHostedZone': 'Retrieve hosted zone details and configuration',
    'route53:ListHostedZones': 'Enumerate all Route 53 hosted zones',
    'route53:ListResourceRecordSets': 'Read DNS records within hosted zones',
    'route53:ListTagsForResources': 'Read tags on hosted zones for organization and filtering',
    'route53:ListQueryLoggingConfigs': 'Discover DNS query logging configurations',
    'route53:GetHealthCheck': 'Retrieve health check configurations',
    'route53:ListHealthChecks': 'Enumerate Route 53 health checks'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_dns_route53_read_only" {
  name        = "InfobloxUDDI-DnsRoute53-ReadOnly"
  description = "Infoblox Universal DDI - Route 53 DNS read-only permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "route53:GetHostedZone",
          "route53:ListHostedZones",
          "route53:ListResourceRecordSets",
          "route53:ListTagsForResources",
          "route53:ListQueryLoggingConfigs",
          "route53:GetHealthCheck",
          "route53:ListHealthChecks"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-DnsRoute53-ReadOnly".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const dnsRoute53Bidirectional = {
  id: 'dnsRoute53Bidirectional',
  product: 'ddi',
  name: 'DNS (Route 53) - Bidirectional',
  question: 'Sync DNS zones?',
  subQuestion: 'Bidirectional (read and write)',
  actions: [
    'route53:GetHostedZone',
    'route53:ListHostedZones',
    'route53:ListResourceRecordSets',
    'route53:ListTagsForResources',
    'route53:ListQueryLoggingConfigs',
    'route53:CreateHostedZone',
    'route53:DeleteHostedZone',
    'route53:ChangeResourceRecordSets',
    'route53:UpdateHostedZoneComment',
    'route53:ListVPCAssociationAuthorizations',
    'route53:ListTrafficPolicyInstancesByHostedZone',
    'ec2:DescribeRegions',
    'ec2:DescribeVpcs'
  ],
  rationale: {
    'route53:GetHostedZone': 'Retrieve hosted zone details and configuration',
    'route53:ListHostedZones': 'Enumerate all Route 53 hosted zones',
    'route53:ListResourceRecordSets': 'Read DNS records within hosted zones',
    'route53:ListTagsForResources': 'Read tags on hosted zones for organization and filtering',
    'route53:ListQueryLoggingConfigs': 'Discover DNS query logging configurations',
    'route53:CreateHostedZone': 'Create new hosted zones for bidirectional DNS sync',
    'route53:DeleteHostedZone': 'Remove hosted zones during bidirectional cleanup',
    'route53:ChangeResourceRecordSets': 'Create, update, and delete DNS records',
    'route53:UpdateHostedZoneComment': 'Update hosted zone descriptions',
    'route53:ListVPCAssociationAuthorizations': 'List VPC association authorizations for private zones',
    'route53:ListTrafficPolicyInstancesByHostedZone': 'Enumerate traffic policy instances per zone',
    'ec2:DescribeRegions': 'List available AWS regions for zone association',
    'ec2:DescribeVpcs': 'List VPCs for private hosted zone VPC associations'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_dns_route53_bidirectional" {
  name        = "InfobloxUDDI-DnsRoute53-Bidirectional"
  description = "Infoblox Universal DDI - Route 53 DNS bidirectional permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "route53:GetHostedZone",
          "route53:ListHostedZones",
          "route53:ListResourceRecordSets",
          "route53:ListTagsForResources",
          "route53:ListQueryLoggingConfigs",
          "route53:CreateHostedZone",
          "route53:DeleteHostedZone",
          "route53:ChangeResourceRecordSets",
          "route53:UpdateHostedZoneComment",
          "route53:ListVPCAssociationAuthorizations",
          "route53:ListTrafficPolicyInstancesByHostedZone",
          "ec2:DescribeRegions",
          "ec2:DescribeVpcs"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-DnsRoute53-Bidirectional".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const cloudForwardingDiscovery = {
  id: 'cloudForwardingDiscovery',
  product: 'ddi',
  name: 'Cloud Forwarding - Discovery Only',
  question: 'Route 53 Resolver endpoint management?',
  subQuestion: 'Discovery only',
  actions: [
    'route53resolver:ListResolverEndpoints',
    'route53resolver:ListResolverEndpointIpAddresses',
    'route53resolver:ListResolverRules',
    'route53resolver:ListResolverRuleAssociations',
    'ec2:DescribeVpcs',
    'ec2:DescribeSubnets'
  ],
  rationale: {
    'route53resolver:ListResolverEndpoints': 'Enumerate Route 53 Resolver inbound and outbound endpoints',
    'route53resolver:ListResolverEndpointIpAddresses': 'Get IP addresses assigned to resolver endpoints',
    'route53resolver:ListResolverRules': 'List DNS forwarding rules configured on resolver',
    'route53resolver:ListResolverRuleAssociations': 'Discover which VPCs are associated with forwarding rules',
    'ec2:DescribeVpcs': 'List VPCs for resolver endpoint placement context',
    'ec2:DescribeSubnets': 'Enumerate subnets available for resolver endpoints'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_cloud_forwarding_discovery" {
  name        = "InfobloxUDDI-CloudForwarding-Discovery"
  description = "Infoblox Universal DDI - Cloud forwarding discovery-only permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "route53resolver:ListResolverEndpoints",
          "route53resolver:ListResolverEndpointIpAddresses",
          "route53resolver:ListResolverRules",
          "route53resolver:ListResolverRuleAssociations",
          "ec2:DescribeVpcs",
          "ec2:DescribeSubnets"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-CloudForwarding-Discovery".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

const cloudForwardingFull = {
  id: 'cloudForwardingFull',
  product: 'ddi',
  name: 'Cloud Forwarding - Full Management',
  question: 'Route 53 Resolver endpoint management?',
  subQuestion: 'Full management',
  actions: [
    'route53resolver:*',
    'ec2:DescribeNetworkInterfaces',
    'ec2:CreateNetworkInterface',
    'ec2:DeleteNetworkInterface',
    'ec2:GetSecurityGroupsForVpc',
    'ec2:DescribeRegions',
    'ec2:DescribeVpcs',
    'ec2:DescribeSubnets',
    'ec2:DescribeAvailabilityZones',
    'ec2:ModifyNetworkInterfaceAttribute',
    'ec2:CreateNetworkInterfacePermission',
    'ec2:DescribeSecurityGroups'
  ],
  rationale: {
    'route53resolver:*': 'Full access to Route 53 Resolver for endpoint and rule management',
    'ec2:DescribeNetworkInterfaces': 'List ENIs used by resolver endpoints',
    'ec2:CreateNetworkInterface': 'Create ENIs for new resolver endpoints',
    'ec2:DeleteNetworkInterface': 'Clean up ENIs when removing resolver endpoints',
    'ec2:GetSecurityGroupsForVpc': 'List security groups available for resolver endpoint ENIs',
    'ec2:DescribeRegions': 'List available AWS regions for resolver deployment',
    'ec2:DescribeVpcs': 'List VPCs for resolver endpoint placement',
    'ec2:DescribeSubnets': 'Enumerate subnets for resolver endpoint IP assignment',
    'ec2:DescribeAvailabilityZones': 'List AZs for multi-AZ resolver endpoint deployment',
    'ec2:ModifyNetworkInterfaceAttribute': 'Update ENI attributes for resolver endpoint configuration',
    'ec2:CreateNetworkInterfacePermission': 'Grant cross-account ENI access for resolver endpoints',
    'ec2:DescribeSecurityGroups': 'List security groups for resolver endpoint network access control'
  },
  terraform: `resource "aws_iam_policy" "infoblox_uddi_cloud_forwarding_full" {
  name        = "InfobloxUDDI-CloudForwarding-FullManagement"
  description = "Infoblox Universal DDI - Cloud forwarding full management permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "route53resolver:*",
          "ec2:DescribeNetworkInterfaces",
          "ec2:CreateNetworkInterface",
          "ec2:DeleteNetworkInterface",
          "ec2:GetSecurityGroupsForVpc",
          "ec2:DescribeRegions",
          "ec2:DescribeVpcs",
          "ec2:DescribeSubnets",
          "ec2:DescribeAvailabilityZones",
          "ec2:ModifyNetworkInterfaceAttribute",
          "ec2:CreateNetworkInterfacePermission",
          "ec2:DescribeSecurityGroups"
        ]
        Resource = "*"
      }
    ]
  })
}`,
  setupGuide: `1. Open IAM Console > Policies > Create Policy.
2. Select the JSON tab and paste the policy document.
3. Name the policy "InfobloxUDDI-CloudForwarding-FullManagement".
4. Attach the policy to the IAM role used by Infoblox Universal DDI.`
};

// Infoblox requires exactly this role name (case-sensitive) in every account.
const AWS_DISCOVERY_ROLE_NAME = 'infoblox_discovery';

const multiAccount = {
  id: 'multiAccount',
  product: 'both',
  name: 'Multi-Account',
  question: 'Discovery across multiple AWS accounts?',
  policies: [
    {
      name: 'Trust Policy',
      type: 'trust',
      description: 'IAM role trust policy for each account. Allows the Infoblox UDDI service to assume the role with External ID verification.',
      document: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: 'arn:aws:iam::902917483333:root' },
            Action: 'sts:AssumeRole',
            Condition: {
              StringEquals: { 'sts:ExternalId': '<YOUR_EXTERNAL_ID>' }
            }
          }
        ]
      }
    }
  ],
  rationale: {
    'Trust Policy': 'Allows the Infoblox UDDI service account to assume the discovery role directly in each configured AWS account with External ID verification'
  },
  terraform: `# Repeat this role in every AWS account that Infoblox should discover.
resource "aws_iam_role" "infoblox_uddi_discovery_role" {
  name = "infoblox_discovery"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::902917483333:root"
        }
        Action = "sts:AssumeRole"
        Condition = {
          StringEquals = {
            "sts:ExternalId" = var.infoblox_external_id
          }
        }
      }
    ]
  })
}`,
  setupGuide: `1. In every AWS account to discover, create IAM role "infoblox_discovery" (mandatory, case-sensitive name) with the Infoblox trust policy.
2. Require the External ID supplied by the Infoblox Portal.
3. Attach the generated discovery policy to the role in each account.
4. Configure each account role ARN in the Infoblox Portal.
5. Optional, parent account only, for automatic sub-account discovery: also attach the AWS managed policy AWSOrganizationsReadOnlyAccess.`
};

/**
 * All AWS feature categories for the UDDI Permission Scope Helper.
 *
 * Keys are feature IDs, values contain actions, terraform, setupGuide, and rationale.
 * DNS (Route 53) and Cloud Forwarding have sub-feature variants as separate entries.
 * Multi-Account uses a policies array instead of actions.
 */
export const AWS_FEATURES = {
  vpcIpamDiscovery,
  ec2Networking,
  s3BucketVisibility,
  dnsRoute53ReadOnly,
  dnsRoute53Bidirectional,
  cloudForwardingDiscovery,
  cloudForwardingFull,
  multiAccount
};

// Vendor statements (asset categories) each capability needs in full.
const AWS_FEATURE_STATEMENTS = {
  vpcIpamDiscovery: ['VPCSubnetRouteReadOnly', 'IPAMReadOnly', 'DirectConnectReadOnly'],
  ec2Networking: ['SecurityGroupReadOnly', 'StorageVolumeReadOnly', 'LoadBalancerReadOnly', 'CloudWatchReadOnly'],
  s3BucketVisibility: ['S3BucketMetadataReadOnly'],
  dnsRoute53ReadOnly: ['Route53ReadOnly'],
  dnsRoute53Bidirectional: [],
  cloudForwardingDiscovery: ['Route53ResolverReadOnly'],
  cloudForwardingFull: ['Route53ResolverReadOnly']
};

// Asset types of the vendor per-asset table and the actions each one needs, for the
// guide step that lists what a selection leaves out. Route 53 and Resolver rows are DNS
// capabilities, not asset types; ec2:DescribeRouteTables counts for Route Tables only.
const AWS_ASSET_TYPE_ACTIONS = {
  'Security Groups': ['ec2:DescribeSecurityGroups', 'ec2:DescribeSecurityGroupRules', 'ec2:DescribeSecurityGroupReferences', 'ec2:DescribeStaleSecurityGroups'],
  'VPC': ['ec2:DescribeVpcs', 'ec2:DescribeVpcAttribute', 'ec2:DescribeVpcPeeringConnections', 'ec2:DescribeNetworkAcls'],
  'Subnet': ['ec2:DescribeSubnets', 'ec2:DescribeAvailabilityZones'],
  'Internet Gateways': ['ec2:DescribeInternetGateways', 'ec2:DescribeEgressOnlyInternetGateways'],
  'NAT Gateways': ['ec2:DescribeNatGateways'],
  'Transit Gateways': ['ec2:DescribeTransitGateways', 'ec2:DescribeTransitGatewayVpcAttachments', 'ec2:DescribeTransitGatewayPeeringAttachments'],
  'Elastic IP Addresses': ['ec2:DescribeAddresses'],
  'Route Tables': ['ec2:DescribeRouteTables'],
  'Network Interfaces': ['ec2:DescribeNetworkInterfaces'],
  'VPC Endpoints': ['ec2:DescribeVpcEndpoints'],
  'VPN Connection': ['ec2:DescribeVpnConnections'],
  'VPN Gateway': ['ec2:DescribeVpnGateways'],
  'Customer Gateway': ['ec2:DescribeCustomerGateways'],
  'EBS Volumes': ['ec2:DescribeVolumes', 'ec2:DescribeVolumeStatus', 'ec2:DescribeSnapshots', 'ec2:DescribeSnapshotAttribute'],
  'Direct Connect Gateway': ['directconnect:DescribeDirectConnectGateways', 'directconnect:DescribeDirectConnectGatewayAttachments', 'directconnect:DescribeConnections', 'directconnect:DescribeVirtualInterfaces'],
  'S3 Buckets': ['s3:ListAllMyBuckets', 's3:GetBucketLocation'],
  'S3 Bucket Public Access Blocks': ['s3:GetBucketPublicAccessBlock'],
  'S3 Bucket Policies': ['s3:GetBucketPolicy', 's3:GetBucketPolicyStatus', 's3:GetBucketAcl', 's3:GetBucketWebsite'],
  'Elastic LoadBalancer': ['elasticloadbalancing:DescribeLoadBalancers', 'elasticloadbalancing:DescribeLoadBalancerAttributes'],
  'Listeners': ['elasticloadbalancing:DescribeListeners', 'elasticloadbalancing:DescribeRules'],
  'Target Groups': ['elasticloadbalancing:DescribeTargetGroups', 'elasticloadbalancing:DescribeTargetHealth'],
  'Instances': ['ec2:DescribeInstances', 'ec2:DescribeRegions'],
  'Metrics': ['cloudwatch:ListMetrics', 'cloudwatch:GetMetricStatistics', 'cloudwatch:GetMetricData'],
  'IPAMs': ['ec2:DescribeIpams'],
  'Scopes': ['ec2:DescribeIpamScopes', 'ec2:DescribeIpamResourceDiscoveries'],
  'Pools': ['ec2:DescribeIpamPools', 'ec2:GetIpamPoolCidrs', 'ec2:GetIpamPoolAllocations', 'ec2:GetIpamResourceCidrs']
};

/**
 * Merge and deduplicate IAM actions from selected feature IDs.
 *
 * Each selected feature contributes its own `actions` and the vendor
 * statements of its asset categories; every selection with permissions
 * also gets ec2:DescribeRegions (initial AWS client/region setup).
 * Skips features that lack an `actions` array (e.g., multiAccount).
 * Returns a sorted, unique array of IAM action strings.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AWS_FEATURES
 * @returns {string[]} Sorted, deduplicated IAM action strings
 */
export function getAwsActions(selectedFeatureIds) {
  const selectedCapabilities = selectedFeatureIds.filter(id => {
    const feature = AWS_FEATURES[id];
    return feature && Array.isArray(feature.actions);
  });

  if (selectedCapabilities.length === 0) {
    return [];
  }

  const allActions = ['ec2:DescribeRegions'];
  for (const id of selectedCapabilities) {
    allActions.push(...AWS_FEATURES[id].actions);
    for (const statement of AWS_READ_ONLY_POLICY_STATEMENTS) {
      if (AWS_FEATURE_STATEMENTS[id].includes(statement.Sid)) {
        allActions.push(...statement.Action);
      }
    }
  }
  return [...new Set(allActions)].sort();
}

/**
 * Generate a complete AWS IAM policy JSON document from selected features.
 *
 * Keeps the documented read-only statements (Sids and order), each filtered
 * to the actions the selection needs; empty statements are dropped.
 * Selected management capabilities add their extra actions in a separate
 * statement.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AWS_FEATURES
 * @returns {string} Pretty-printed JSON policy string, or '' when no permissions are selected
 */
export function generateAwsPolicy(selectedFeatureIds) {
  const actions = getAwsActions(selectedFeatureIds);

  // An IAM policy with an empty Action list is invalid, so emit nothing.
  if (actions.length === 0) {
    return '';
  }

  const statements = AWS_READ_ONLY_POLICY_STATEMENTS.map(statement => ({
    ...statement,
    Action: statement.Action.filter(action => actions.includes(action))
  })).filter(statement => statement.Action.length > 0);

  const additionalActions = actions.filter(
    action => !AWS_SHARED_READ_ONLY_ACTIONS.includes(action)
  );

  if (additionalActions.length > 0) {
    statements.push({
      Sid: 'InfobloxUDDIAdditionalManagement',
      Effect: 'Allow',
      Action: additionalActions,
      Resource: '*'
    });
  }

  const policy = {
    Version: '2012-10-17',
    Statement: statements
  };

  return JSON.stringify(policy, null, 2);
}

/**
 * Generate AWS CLI commands for the selected feature set.
 *
 * Produces CLI-ready commands using `aws iam create-policy`, `aws iam create-role`,
 * and `aws iam attach-role-policy`, with heredocs for the policy documents.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AWS_FEATURES
 * @returns {string} AWS CLI command sequence
 */
export function generateAwsCli(selectedFeatureIds) {
  const actions = getAwsActions(selectedFeatureIds);
  const parts = [];
  const hasMultiAccount = selectedFeatureIds.includes('multiAccount');

  if (actions.length === 0 && !hasMultiAccount) {
    return '';
  }

  // Strict mode in a subshell: a failed step (for example create-role on an existing role)
  // stops the script, and a pasted script does not close the customer's terminal.
  parts.push(`${hasMultiAccount
    ? '# Run these commands in every AWS account that Infoblox should discover.'
    : '# Run these commands in the AWS account that Infoblox should discover.'}
# Runs in a subshell so a failed step stops the script without closing your terminal.
(
set -euo pipefail`);

  if (actions.length > 0) {
    const policyJson = generateAwsPolicy(selectedFeatureIds);
    parts.push(`# Create the managed policy for the selected AWS permissions
cat > infoblox-uddi-policy.json <<'EOF'
${policyJson}
EOF

POLICY_ARN=$(aws iam create-policy \\
  --policy-name "InfobloxUDDI-Discovery" \\
  --description "Infoblox Universal DDI - Combined discovery permissions" \\
  --policy-document file://infoblox-uddi-policy.json \\
  --query 'Policy.Arn' --output text)`);
  }

  parts.push(`# Create the role that Infoblox assumes. The role name ${AWS_DISCOVERY_ROLE_NAME} is mandatory and case-sensitive.
# Replace <YOUR_EXTERNAL_ID> with the External ID from the Infoblox Portal and
# confirm there that the Principal ID is 902917483333.
# If the role already exists, check that its trust policy matches the one below before attaching.
cat > infoblox-uddi-discovery-trust-policy.json <<'EOF'
${JSON.stringify(multiAccount.policies[0].document, null, 2)}
EOF

aws iam create-role \\
  --role-name "${AWS_DISCOVERY_ROLE_NAME}" \\
  --assume-role-policy-document file://infoblox-uddi-discovery-trust-policy.json`);

  if (actions.length > 0) {
    parts.push(`# Attach the policy created above to the role
aws iam attach-role-policy \\
  --role-name "${AWS_DISCOVERY_ROLE_NAME}" \\
  --policy-arn "$POLICY_ARN"`);
  }

  if (hasMultiAccount) {
    parts.push(`# Optional, parent (management) account only: uncomment if Infoblox should discover
# the sub-accounts automatically instead of you entering every account role ARN.
# aws iam attach-role-policy \\
#   --role-name "${AWS_DISCOVERY_ROLE_NAME}" \\
#   --policy-arn "arn:aws:iam::aws:policy/AWSOrganizationsReadOnlyAccess"`);
  }

  return `${parts.join('\n\n')}\n)`;
}

/**
 * Generate combined Terraform HCL for selected AWS features.
 *
 * Produces a single aws_iam_policy resource with all deduplicated actions and
 * the discovery role trusted by Infoblox. If multiAccount is selected, an
 * opt-in AWSOrganizationsReadOnlyAccess attachment for the parent account is added.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AWS_FEATURES
 * @returns {string} Terraform HCL string
 */
export function generateAwsTerraform(selectedFeatureIds) {
  const actions = getAwsActions(selectedFeatureIds);
  const parts = [];
  const hasMultiAccount = selectedFeatureIds.includes('multiAccount');

  if (actions.length > 0) {
    const policy = JSON.parse(generateAwsPolicy(selectedFeatureIds));
    const statementsHcl = policy.Statement.map(statement => {
      const actionsHcl = statement.Action
        .map(action => `          "${action}"`)
        .join(',\n');

      return `      {
        Sid    = "${statement.Sid}"
        Effect = "${statement.Effect}"
        Action = [
${actionsHcl}
        ]
        Resource = "${statement.Resource}"
      }`;
    });

    parts.push(`resource "aws_iam_policy" "infoblox_uddi_discovery" {
  name        = "InfobloxUDDI-Discovery"
  description = "Infoblox Universal DDI - Combined discovery permissions"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
${statementsHcl.join(',\n')}
    ]
  })
}`);
  }

  if (actions.length === 0 && !hasMultiAccount) {
    return '';
  }

  parts.unshift(`variable "infoblox_external_id" {
  description = "External ID shown in the Infoblox Portal"
  type        = string
}`);

  parts.push(`# The role name ${AWS_DISCOVERY_ROLE_NAME} is mandatory and case-sensitive.
# Confirm in the Infoblox Portal that the Principal ID is 902917483333.
${hasMultiAccount ? '# Apply this configuration in every AWS account that Infoblox should discover.\n' : ''}resource "aws_iam_role" "infoblox_uddi_discovery_role" {
  name = "${AWS_DISCOVERY_ROLE_NAME}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::902917483333:root"
        }
        Action = "sts:AssumeRole"
        Condition = {
          StringEquals = {
            "sts:ExternalId" = var.infoblox_external_id
          }
        }
      }
    ]
  })
}`);

  if (actions.length > 0) {
    parts.push(`resource "aws_iam_role_policy_attachment" "infoblox_uddi_discovery" {
  role       = aws_iam_role.infoblox_uddi_discovery_role.name
  policy_arn = aws_iam_policy.infoblox_uddi_discovery.arn
}`);
  }

  if (hasMultiAccount) {
    parts.push(`variable "infoblox_parent_account" {
  description = "Set to true only in the parent (management) account, and only if Infoblox should discover the sub-accounts automatically instead of you entering every account role ARN"
  type        = bool
  default     = false
}

# Optional, parent (management) account only: automatic sub-account discovery.
resource "aws_iam_role_policy_attachment" "infoblox_uddi_organizations_read_only" {
  count      = var.infoblox_parent_account ? 1 : 0
  role       = aws_iam_role.infoblox_uddi_discovery_role.name
  policy_arn = "arn:aws:iam::aws:policy/AWSOrganizationsReadOnlyAccess"
}`);
  }

  return parts.join('\n\n');
}

/**
 * Generate a combined step-by-step setup guide for selected AWS features.
 *
 * Produces IAM Console instructions for creating the policy and the role.
 * Multi-account adds the per-account repetition and the optional
 * parent-account Organizations policy.
 *
 * @param {string[]} selectedFeatureIds - Array of feature ID keys from AWS_FEATURES
 * @returns {string} Plain text guide with numbered steps
 */
export function generateAwsGuide(selectedFeatureIds) {
  const actions = getAwsActions(selectedFeatureIds);
  const hasMultiAccount = selectedFeatureIds.includes('multiAccount');
  const steps = [];
  let stepNum = 1;

  if (actions.length > 0) {
    steps.push(`${stepNum}. Open the AWS IAM Console and navigate to Policies > Create Policy.`);
    stepNum++;
    steps.push(hasMultiAccount
      ? `${stepNum}. Select the JSON tab and paste only the "document" of the entry named "Permissions Policy" from the Policy tab, not the whole output.`
      : `${stepNum}. Select the JSON tab and paste the content of the Policy tab as is.`);
    stepNum++;
    steps.push(`${stepNum}. Name the policy "InfobloxUDDI-Discovery" and create it.`);
    stepNum++;
  }

  if (actions.length > 0 || hasMultiAccount) {
    // The Policy tab shows the trust policy only with Multi-Account; the console wizard writes it itself.
    const trustHint = !hasMultiAccount
      ? ''
      : actions.length > 0
        ? ' The resulting trust relationship of the role must match the "document" of the entry named "Trust Policy" in the Policy tab.'
        : ' The resulting trust relationship of the role must match the trust policy shown in the Policy tab.';
    steps.push(`${stepNum}. Create an IAM role named "${AWS_DISCOVERY_ROLE_NAME}". This name is mandatory and case-sensitive. For the trusted entity, select "Another AWS account" and enter the Principal ID shown in the Infoblox Portal (902917483333; confirm it in the Portal).`);
    stepNum++;
    steps.push(`${stepNum}. Enable "Require external ID" and enter the External ID from the Infoblox Portal (found under cloud provider connection settings). This prevents confused deputy attacks.${trustHint}`);
    stepNum++;
    if (actions.length > 0) {
      steps.push(`${stepNum}. Attach the "InfobloxUDDI-Discovery" policy to the role.`);
      stepNum++;
    } else {
      steps.push(`${stepNum}. Attach a permissions policy to the role. This selection only sets up the role trust in each account; discovery still needs the permissions policy (select the capabilities you use to generate it, or attach your existing discovery policy).`);
      stepNum++;
    }
    if (hasMultiAccount) {
      steps.push(`${stepNum}. Repeat the steps above in every AWS account that Infoblox should discover, with the same role name, Principal ID and External ID.`);
      stepNum++;
      steps.push(`${stepNum}. Configure every account role ARN in the Infoblox Portal under cloud provider settings.`);
      stepNum++;
      steps.push(`${stepNum}. Optional, parent (management) account only: if you use "Auto-Discover Multiple" in the Infoblox Portal, so that Infoblox discovers the sub-accounts automatically instead of you entering every account role ARN, also attach the AWS managed policy "AWSOrganizationsReadOnlyAccess" to the role in the parent account. Only if the account you discover from is a member account, not the AWS management account: the management account must also grant it access with an AWS Organizations delegation (resource) policy.`);
      stepNum++;
    } else {
      steps.push(`${stepNum}. Copy the role ARN and configure it in the Infoblox Portal under cloud provider settings.`);
      stepNum++;
    }
    // Infoblox: resources left out of the policy must also be excluded in the discovery job.
    const excluded = Object.keys(AWS_ASSET_TYPE_ACTIONS)
      .filter(asset => !AWS_ASSET_TYPE_ACTIONS[asset].every(action => actions.includes(action)));
    if (excluded.length > 0 && selectedFeatureIds.some(id => AWS_FEATURES[id]?.product === 'assetInsight')) {
      steps.push(`${stepNum}. In the discovery job in the Infoblox Portal, open "Excluded Asset Types" and exclude the asset types this policy does not grant: ${excluded.join(', ')}.`);
      stepNum++;
    }
  }

  return steps.join('\n');
}
