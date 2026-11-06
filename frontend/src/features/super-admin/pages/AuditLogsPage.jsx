import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Download,
  Eye,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText,
  TrendingUp,
  SearchX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X
} from "lucide-react";

const auditLogsData = [
  {
    activityId: "ACT-901",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Create Tenant Account",
    activityType: "Tenant Creation",
    module: "Tenant Management",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-30 11:20:15 UTC",
    status: "Success",
    affectedEntity: "Wellness Health Clinic (TEN-8841)",
    description: "Successfully provisioned dedicated schema namespace and initial root tenant administrator account for Wellness Health Clinic.",
    metadata: {
      tenantId: "TEN-8841",
      assignedPlan: "Enterprise",
      initialAdminEmail: "evelyn@wellnesshealth.com",
      shardCluster: "us-east-cluster-01"
    }
  },
  {
    activityId: "ACT-902",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Approve Tenant Registration",
    activityType: "Tenant Approval",
    module: "Tenant Management",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-30 09:14:22 UTC",
    status: "Success",
    affectedEntity: "Horizon Dental Specialists (TEN-8828)",
    description: "Approved self-serve tenant onboarding submission after verifying compliance accreditation and business registration documents.",
    metadata: {
      tenantId: "TEN-8828",
      onboardingSubmissionId: "ONB-4491",
      verifiedBy: "alex.morgan@globeslot.com",
      slaTier: "Standard 99.9%"
    }
  },
  {
    activityId: "ACT-903",
    userName: "System Automation",
    userRole: "System Automation",
    actionPerformed: "Upgrade Subscription Plan",
    activityType: "Subscription Updates",
    module: "Subscriptions & Billing",
    ipAddress: "54.240.196.18",
    location: "US West (Oregon)",
    dateTime: "2026-10-30 08:05:40 UTC",
    status: "Success",
    affectedEntity: "Apex Legal Solutions (TEN-8796)",
    description: "Automated recurring plan upgrade triggered by Stripe webhook confirmation. Plan upgraded from Starter to Enterprise.",
    metadata: {
      invoiceId: "in_1Q8zL32eZvKYlo2CL901kM",
      previousTier: "Starter ($49/mo)",
      newTier: "Enterprise ($499/mo)",
      seatLimit: "Unlimited"
    }
  },
  {
    activityId: "ACT-904",
    userName: "Unknown Actor",
    userRole: "Anonymous Client",
    actionPerformed: "Admin Console Login Failed",
    activityType: "Login Attempts",
    module: "Security & Authentication",
    ipAddress: "203.0.113.88",
    location: "AP East (Tokyo)",
    dateTime: "2026-10-30 06:45:12 UTC",
    status: "Failed",
    affectedEntity: "Super Admin Portal (/auth/super-admin)",
    description: "Consecutive bad password attempts detected on super admin login route. Client IP temporarily blacklisted by WAF.",
    metadata: {
      attemptedIdentifier: "admin.super@globeslot.com",
      failureReason: "Invalid credentials hash",
      wafAction: "403 Rate Limit Enforced"
    }
  },
  {
    activityId: "ACT-905",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Update Global Audit Retention Policy",
    activityType: "Platform Setting Changes",
    module: "Platform Settings",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-29 21:18:00 UTC",
    status: "Success",
    affectedEntity: "Global Platform Settings (Maintenance)",
    description: "Modified global audit log retention lifespan and configured immutable cryptographic archival to cold storage.",
    metadata: {
      parameterKey: "auditRetentionDays",
      oldValue: "90 days",
      newValue: "365 days",
      enforceLock: "True"
    }
  },
  {
    activityId: "ACT-906",
    userName: "Sarah Connor",
    userRole: "SecOps",
    actionPerformed: "Invite New Platform User",
    activityType: "User Management Actions",
    module: "User Management",
    ipAddress: "192.0.2.78",
    location: "EU Central (Frankfurt)",
    dateTime: "2026-10-29 18:30:45 UTC",
    status: "Success",
    affectedEntity: "Platform User: david.kim@globeslot.com",
    description: "Dispatched cryptographically signed user invitation with role assignments for Platform Auditor.",
    metadata: {
      invitedEmail: "david.kim@globeslot.com",
      assignedRole: "Platform Auditor",
      tokenExpiryHours: "48 hours"
    }
  },
  {
    activityId: "ACT-907",
    userName: "Auth Guard Service",
    userRole: "SecOps",
    actionPerformed: "Multiple Failed MFA Lockout",
    activityType: "Login Attempts",
    module: "Security & Authentication",
    ipAddress: "203.0.113.201",
    location: "EU West (London)",
    dateTime: "2026-10-29 16:15:20 UTC",
    status: "Warning",
    affectedEntity: "Staff User: claire.bennett@apex.co",
    description: "User exceeded allowed threshold for invalid TOTP authenticator token submissions. Account placed in 2-hour quarantine.",
    metadata: {
      userId: "USR-88102",
      totalFailures: "5 attempts",
      actionTaken: "Temporary suspension",
      quarantineWindow: "120 minutes"
    }
  },
  {
    activityId: "ACT-908",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Suspend Delinquent Tenant",
    activityType: "Tenant Approval",
    module: "Tenant Management",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-29 14:02:11 UTC",
    status: "Warning",
    affectedEntity: "Atlas Consulting (TEN-8812)",
    description: "Manual administrative suspension applied after second failed billing grace period. Tenant subdomains redirected to placeholder.",
    metadata: {
      tenantId: "TEN-8812",
      unpaidInvoices: "$298.00",
      gracePeriodDays: "14 days",
      action: "SUSPEND_SERVICES"
    }
  },
  {
    activityId: "ACT-909",
    userName: "Marcus Vance",
    userRole: "Tenant Admin",
    actionPerformed: "Update Billing Interval",
    activityType: "Subscription Updates",
    module: "Subscriptions & Billing",
    ipAddress: "198.51.100.45",
    location: "US West (Oregon)",
    dateTime: "2026-10-28 22:50:19 UTC",
    status: "Success",
    affectedEntity: "Studio North (TEN-8835)",
    description: "Switched subscription payment schedule from monthly billing cycle to discounted annual billing term.",
    metadata: {
      tenantId: "TEN-8835",
      planName: "Pro Tier",
      newCadence: "Annual ($1,490/yr)",
      discountApplied: "16.7%"
    }
  },
  {
    activityId: "ACT-910",
    userName: "CertManager Bot",
    userRole: "System Automation",
    actionPerformed: "Rotate TLS Wildcard Certificates",
    activityType: "Platform Setting Changes",
    module: "Platform Settings",
    ipAddress: "10.0.12.4",
    location: "Internal Cluster VPC",
    dateTime: "2026-10-28 20:00:10 UTC",
    status: "Success",
    affectedEntity: "Ingress Gateway (*.globeslot.io)",
    description: "Automated Let's Encrypt certificate renewal job succeeded. Edge proxies gracefully reloaded without dropping active TCP connections.",
    metadata: {
      certId: "CRT-TLS-2026-10",
      algorithm: "ECDSA P-384",
      validThrough: "2027-01-25 20:00:00 UTC"
    }
  },
  {
    activityId: "ACT-911",
    userName: "Sarah Connor",
    userRole: "SecOps",
    actionPerformed: "Revoke Inactive Admin Session",
    activityType: "User Management Actions",
    module: "User Management",
    ipAddress: "192.0.2.78",
    location: "EU Central (Frankfurt)",
    dateTime: "2026-10-28 18:14:45 UTC",
    status: "Success",
    affectedEntity: "Session: SES-991204 (admin.ops@globeslot.com)",
    description: "Security operator initiated global session token invalidation following detected idle inactivity over 12 hours.",
    metadata: {
      sessionId: "SES-991204",
      idleDurationMinutes: "740",
      jwtJtiRevoked: "jti-91a82f-29"
    }
  },
  {
    activityId: "ACT-912",
    userName: "Payment Webhook Worker",
    userRole: "System Automation",
    actionPerformed: "Process Stripe Webhook Event Failed",
    activityType: "Subscription Updates",
    module: "Subscriptions & Billing",
    ipAddress: "54.187.205.12",
    location: "US West (Oregon)",
    dateTime: "2026-10-28 16:30:28 UTC",
    status: "Failed",
    affectedEntity: "Webhook Route /api/v1/stripe/events",
    description: "HMAC signature timestamp header validation failed during webhook ingestion. Discarded payload without database mutation.",
    metadata: {
      rawEventId: "evt_3N019x291K",
      failureReason: "Timestamp drift > 300 seconds",
      droppedPayloadSize: "1,420 bytes"
    }
  },
  {
    activityId: "ACT-913",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Update Platform Security Standards",
    activityType: "Platform Setting Changes",
    module: "Platform Settings",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-28 14:05:00 UTC",
    status: "Success",
    affectedEntity: "Security Configuration (Password Policy)",
    description: "Increased minimum password complexity requirement to 14 alphanumeric characters with mandatory special character enforcement.",
    metadata: {
      settingKey: "minPasswordLength",
      previousValue: "10",
      updatedValue: "14",
      requireSpecialChars: "True"
    }
  },
  {
    activityId: "ACT-914",
    userName: "Sophie Martin",
    userRole: "Staff",
    actionPerformed: "Staff Workspace Login Succeeded",
    activityType: "Login Attempts",
    module: "Security & Authentication",
    ipAddress: "198.51.100.12",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-28 12:00:15 UTC",
    status: "Success",
    affectedEntity: "Staff Portal (/staff/appointments)",
    description: "Clinician verified credentials and completed push notification 2FA verification from designated clinic workstation terminal.",
    metadata: {
      staffId: "EMP-ST-4402",
      workstation: "Station B-12 Terminal",
      mfaMethod: "Mobile Push Notification"
    }
  },
  {
    activityId: "ACT-915",
    userName: "David Kim",
    userRole: "Tenant Admin",
    actionPerformed: "Provision Tenant Database Replication",
    activityType: "Tenant Creation",
    module: "Tenant Management",
    ipAddress: "198.51.100.67",
    location: "US West (Oregon)",
    dateTime: "2026-10-27 10:11:42 UTC",
    status: "Success",
    affectedEntity: "Tenant Replica Node (TEN-8841-REP)",
    description: "Configured read-only postgres read replica to handle outpatient appointment reporting workloads.",
    metadata: {
      tenantId: "TEN-8841",
      replicaRegion: "us-west-2",
      syncMode: "Asynchronous Streaming"
    }
  },
  {
    activityId: "ACT-916",
    userName: "Audit Daemon",
    userRole: "System Automation",
    actionPerformed: "Sync Immutable Logs to S3",
    activityType: "Platform Setting Changes",
    module: "Platform Settings",
    ipAddress: "10.0.4.88",
    location: "Internal Cluster VPC",
    dateTime: "2026-10-27 08:00:00 UTC",
    status: "Success",
    affectedEntity: "S3 Cold Storage Bucket (gs-audit-archive)",
    description: "Exported daily signed parquet batch logs with cryptographic integrity manifests verified against key store.",
    metadata: {
      recordCount: "14,892 events",
      archiveFile: "audit-2026-10-27.parquet.gz",
      manifestChecksum: "sha256-ff819201ae8b"
    }
  },
  {
    activityId: "ACT-917",
    userName: "Sarah Connor",
    userRole: "SecOps",
    actionPerformed: "Reject Duplicate Tenant Registration",
    activityType: "Tenant Creation",
    module: "Tenant Management",
    ipAddress: "192.0.2.78",
    location: "EU Central (Frankfurt)",
    dateTime: "2026-10-26 15:40:19 UTC",
    status: "Failed",
    affectedEntity: "Duplicate Application (APP-9904)",
    description: "Onboarding rejected because the designated primary domain alias is already bound to an active enterprise tenant.",
    metadata: {
      conflictingDomain: "wellnesshealth.org",
      registeredTenantId: "TEN-8841",
      rejectionReason: "Domain collision conflict"
    }
  },
  {
    activityId: "ACT-918",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Fast-Track Clinic Onboarding Approval",
    activityType: "Tenant Approval",
    module: "Tenant Management",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-25 11:25:33 UTC",
    status: "Success",
    affectedEntity: "Bay Area Pediatrics (TEN-8850)",
    description: "Expedited regulatory verification and issued production tenant keys under clinical priority tier.",
    metadata: {
      tenantId: "TEN-8850",
      medicalLicenseNo: "MED-CA-9921",
      complianceReviewTimeMin: "18"
    }
  },
  {
    activityId: "ACT-919",
    userName: "Billing Monitor Service",
    userRole: "System Automation",
    actionPerformed: "Subscription Downgrade Warning",
    activityType: "Subscription Updates",
    module: "Subscriptions & Billing",
    ipAddress: "54.240.196.22",
    location: "US West (Oregon)",
    dateTime: "2026-10-22 09:50:11 UTC",
    status: "Warning",
    affectedEntity: "Cascade Therapy Group (TEN-8819)",
    description: "Tenant requested downgrade from Enterprise to Starter plan. Over-quota users warned of upcoming read-only freeze.",
    metadata: {
      tenantId: "TEN-8819",
      currentUsers: "34",
      starterCap: "5",
      effectiveDate: "2026-11-01"
    }
  },
  {
    activityId: "ACT-920",
    userName: "SecOps Guard",
    userRole: "SecOps",
    actionPerformed: "Privilege Escalation Attempt Blocked",
    activityType: "Login Attempts",
    module: "Security & Authentication",
    ipAddress: "185.220.101.5",
    location: "EU West (Amsterdam)",
    dateTime: "2026-10-18 03:12:44 UTC",
    status: "Failed",
    affectedEntity: "RBAC Role: SUPER_ADMIN_ROLE",
    description: "Detected unauthorized attempt to modify JWT claims payload and invoke super admin scoped management endpoints.",
    metadata: {
      interceptedTokenJti: "atk_malformed_881",
      targetedRoute: "/api/v1/super-admin/tenants/purge",
      enforcement: "JWT Revocation & Permanent IP Ban"
    }
  },
  {
    activityId: "ACT-921",
    userName: "Alex Morgan",
    userRole: "Super Admin",
    actionPerformed: "Adjust API Rate Limit Policy",
    activityType: "Platform Setting Changes",
    module: "Platform Settings",
    ipAddress: "198.51.100.24",
    location: "US East (N. Virginia)",
    dateTime: "2026-10-14 17:30:00 UTC",
    status: "Warning",
    affectedEntity: "Global Edge Rate Limiters",
    description: "Temporarily doubled API burst allowance to 10,000 requests/minute during planned infrastructure failover exercise.",
    metadata: {
      parameterKey: "burstRateLimitRpm",
      originalLimit: "5,000",
      temporaryLimit: "10,000",
      rollbackScheduled: "2026-10-14 21:00:00 UTC"
    }
  },
  {
    activityId: "ACT-922",
    userName: "Sarah Connor",
    userRole: "SecOps",
    actionPerformed: "Quarantine Compromised Staff Account",
    activityType: "User Management Actions",
    module: "User Management",
    ipAddress: "192.0.2.78",
    location: "EU Central (Frankfurt)",
    dateTime: "2026-10-08 14:15:29 UTC",
    status: "Warning",
    affectedEntity: "Staff User: robert.lang@horizon.com",
    description: "Credential leak identified in external breach feed. Forcibly invalidated all active OAuth tokens and sent password reset challenge.",
    metadata: {
      userId: "USR-94812",
      breachOrigin: "HaveIBeenPwned API Feed",
      actionsEnforced: "Revoke sessions + mandatory password reset"
    }
  },
  {
    activityId: "ACT-923",
    userName: "Sarah Connor",
    userRole: "SecOps",
    actionPerformed: "Reject Role Permission Escalation",
    activityType: "User Management Actions",
    module: "User Management",
    ipAddress: "192.0.2.78",
    location: "EU Central (Frankfurt)",
    dateTime: "2026-09-29 10:05:18 UTC",
    status: "Failed",
    affectedEntity: "Staff User: kevin.miller@globeslot.com",
    description: "Automated policy rejected role change request requesting direct production database access without multi-party authorization.",
    metadata: {
      targetUser: "kevin.miller@globeslot.com",
      requestedRole: "Database Superuser",
      requiredApprovals: "2 SecOps Leads",
      approvalCount: "0"
    }
  },
  {
    activityId: "ACT-924",
    userName: "System Provisioner",
    userRole: "System Automation",
    actionPerformed: "Automated Tenant Database Provisioning",
    activityType: "Tenant Creation",
    module: "Tenant Management",
    ipAddress: "10.0.12.9",
    location: "Internal Cluster VPC",
    dateTime: "2026-09-15 08:30:00 UTC",
    status: "Success",
    affectedEntity: "Evergreen Family Practice (TEN-8855)",
    description: "Automated provisioning pipeline created dedicated schema, migrated base schemas, and seeded initial appointment catalogs.",
    metadata: {
      tenantId: "TEN-8855",
      provisioningPipelineId: "PIPE-TEN-9021",
      migrationDurationMs: "420ms"
    }
  }
];



const AUDIT_PAGE_SIZE_OPTIONS = [
  { value: 8, label: "8 rows" },
  { value: 12, label: "12 rows" },
  { value: 24, label: "24 rows" },
];

const AUDIT_DATE_OPTIONS = [
  { value: "ALL", label: "All Time" },
  { value: "24h", label: "Last 24 Hours" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
];

const AUDIT_ROLE_OPTIONS = [
  { value: "ALL", label: "All Roles" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "SecOps", label: "SecOps" },
  { value: "System Automation", label: "System Automation" },
  { value: "Staff", label: "Staff" },
  { value: "Anonymous Client", label: "Anonymous Client" },
];

const AUDIT_MODULE_OPTIONS = [
  { value: "ALL", label: "All Modules" },
  { value: "Tenant Management", label: "Tenant Management" },
  { value: "Subscriptions & Billing", label: "Subscriptions & Billing" },
  { value: "Security & Authentication", label: "Security & Authentication" },
  { value: "Platform Settings", label: "Platform Settings" },
  { value: "User Management", label: "User Management" },
];

const AUDIT_TYPE_OPTIONS = [
  { value: "ALL", label: "All Activity Types" },
  { value: "Tenant Creation", label: "Tenant Creation" },
  { value: "Tenant Approval", label: "Tenant Approval" },
  { value: "Subscription Updates", label: "Subscription Updates" },
  { value: "Login Attempts", label: "Login Attempts" },
  { value: "Platform Setting Changes", label: "Platform Setting Changes" },
  { value: "User Management Actions", label: "User Management Actions" },
];

const AUDIT_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Success", label: "Success" },
  { value: "Failed", label: "Failed" },
  { value: "Warning", label: "Warning" },
];

export default function AuditLogsPage() {
  const [auditSearchQuery, setAuditSearchQuery] = useState("");
  const [auditStatusFilter, setAuditStatusFilter] = useState("ALL");
  const [auditModuleFilter, setAuditModuleFilter] = useState("ALL");
  const [auditRoleFilter, setAuditRoleFilter] = useState("ALL");
  const [auditTypeFilter, setAuditTypeFilter] = useState("ALL");
  const [auditDateFilter, setAuditDateFilter] = useState("ALL");
  const [auditSortField, setAuditSortField] = useState("dateTime");
  const [auditSortOrder, setAuditSortOrder] = useState("desc");
  const [auditCurrentPage, setAuditCurrentPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(8);
  const [selectedAuditLog, setSelectedAuditLog] = useState(null);
  const [auditToast, setAuditToast] = useState(null);

  const handleAuditSort = (field) => {
    if (auditSortField === field) {
      setAuditSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setAuditSortField(field);
      setAuditSortOrder(field === "dateTime" ? "desc" : "asc");
    }
  };

  const filteredAuditLogs = useMemo(() => {
    const list = auditLogsData.filter((log) => {
      if (auditStatusFilter !== "ALL" && log.status !== auditStatusFilter) {
        return false;
      }
      if (auditModuleFilter !== "ALL" && log.module !== auditModuleFilter) {
        return false;
      }
      if (auditRoleFilter !== "ALL" && log.userRole !== auditRoleFilter) {
        return false;
      }
      if (auditTypeFilter !== "ALL" && log.activityType !== auditTypeFilter) {
        return false;
      }
      if (auditDateFilter !== "ALL") {
        const logTime = new Date(log.dateTime).getTime();
        const now = 1793613600000;
        const diffMs = Math.abs(now - logTime);
        if (auditDateFilter === "24h" && diffMs > 24 * 60 * 60 * 1000) {
          return false;
        }
        if (auditDateFilter === "7d" && diffMs > 7 * 24 * 60 * 60 * 1000) {
          return false;
        }
        if (auditDateFilter === "30d" && diffMs > 30 * 24 * 60 * 60 * 1000) {
          return false;
        }
        if (auditDateFilter === "90d" && diffMs > 90 * 24 * 60 * 60 * 1000) {
          return false;
        }
      }
      if (auditSearchQuery.trim()) {
        const q = auditSearchQuery.toLowerCase();
        const matches =
          log.activityId.toLowerCase().includes(q) ||
          log.userName.toLowerCase().includes(q) ||
          log.userRole.toLowerCase().includes(q) ||
          log.actionPerformed.toLowerCase().includes(q) ||
          log.activityType.toLowerCase().includes(q) ||
          log.module.toLowerCase().includes(q) ||
          log.ipAddress.toLowerCase().includes(q) ||
          log.status.toLowerCase().includes(q) ||
          (log.affectedEntity && log.affectedEntity.toLowerCase().includes(q)) ||
          (log.description && log.description.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      let valA = a[auditSortField] ?? "";
      let valB = b[auditSortField] ?? "";
      if (auditSortField === "dateTime") {
        const timeA = new Date(valA).getTime() || 0;
        const timeB = new Date(valB).getTime() || 0;
        return auditSortOrder === "asc" ? timeA - timeB : timeB - timeA;
      }
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
      if (valA < valB) return auditSortOrder === "asc" ? -1 : 1;
      if (valA > valB) return auditSortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [
    auditStatusFilter,
    auditModuleFilter,
    auditRoleFilter,
    auditTypeFilter,
    auditDateFilter,
    auditSearchQuery,
    auditSortField,
    auditSortOrder,
  ]);

  const auditTotalPages = Math.max(
    1,
    Math.ceil(filteredAuditLogs.length / auditPageSize),
  );
  const paginatedAuditLogs = useMemo(() => {
    const start = (auditCurrentPage - 1) * auditPageSize;
    return filteredAuditLogs.slice(start, start + auditPageSize);
  }, [filteredAuditLogs, auditCurrentPage, auditPageSize]);

  const auditSummaryCards = useMemo(() => {
    return [
      {
        title: "Total Audited Events",
        value: auditLogsData.length.toString(),
        description: "Indexed platform transactions",
        trend: `${auditLogsData.length} Total`,
        trendColor: "text-slate-600",
        icon: FileText,
      },
      {
        title: "Successful Actions",
        value: auditLogsData.filter((l) => l.status === "Success").length.toString(),
        description: "Validated transactions",
        trend: `${Math.round((auditLogsData.filter((l) => l.status === "Success").length / auditLogsData.length) * 100)}%`,
        trendColor: "text-emerald-600",
        icon: CheckCircle2,
      },
      {
        title: "Security & Policy Violations",
        value: auditLogsData.filter((l) => l.status === "Failed").length.toString(),
        description: "Enforced blocks & bans",
        trend: "Blocked",
        trendColor: "text-rose-600",
        icon: AlertCircle,
      },
      {
        title: "Administrative Warnings",
        value: auditLogsData.filter((l) => l.status === "Warning").length.toString(),
        description: "Approaching quota limits",
        trend: "Flagged",
        trendColor: "text-amber-600",
        icon: AlertTriangle,
      },
    ];
  }, []);

  const handleExportAuditLogs = () => {
    const csvHeader =
      "Activity ID,Date Time (UTC),User Name,Role,Action Performed,Activity Type,Module,IP Address,Location,Status,Entity,Description\n";
    const csvRows = filteredAuditLogs
      .map(
        (log) =>
          `"${log.activityId}","${log.dateTime}","${log.userName}","${log.userRole}","${log.actionPerformed}","${log.activityType}","${log.module}","${log.ipAddress}","${log.location}","${log.status}","${log.affectedEntity || ""}","${log.description || ""}"`,
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `audit-logs-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setAuditToast({
      type: "success",
      message: "Audit logs exported successfully as CSV!",
    });
  };

  const handleResetAuditFilters = () => {
    setAuditSearchQuery("");
    setAuditStatusFilter("ALL");
    setAuditModuleFilter("ALL");
    setAuditRoleFilter("ALL");
    setAuditTypeFilter("ALL");
    setAuditDateFilter("ALL");
    setAuditSortField("dateTime");
    setAuditSortOrder("desc");
    setAuditCurrentPage(1);
    setAuditToast({
      type: "success",
      message: "Audit log filters reset to default view.",
    });
  };

  const renderAuditStatusBadge = (status) => {
    switch (status) {
      case "Success":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Success
          </span>
        );
      case "Warning":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Warning
          </span>
        );
      case "Failed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
            <AlertCircle className="w-3 h-3 text-rose-600" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const renderSortableHeader = (label, field) => {
    return (
      <th
        onClick={() => handleAuditSort(field)}
        className="px-4 py-3 text-left font-semibold text-slate-700 hover:text-slate-900 cursor-pointer select-none group transition-colors"
      >
        <div className="flex items-center gap-1.5">
          <span>{label}</span>
        </div>
      </th>
    );
  };

return (
      <div className="space-y-6">
        {auditToast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
            {auditToast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {auditToast.type === "warning" && (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            {auditToast.type === "error" && (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{auditToast.message}</span>
            <button
              type="button"
              onClick={() => setAuditToast(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {selectedAuditLog && (
          <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 text-base">
                        {selectedAuditLog.actionPerformed}
                      </h3>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        {selectedAuditLog.activityId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedAuditLog.activityType} &bull; {selectedAuditLog.module}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAuditLog(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </span>
                  <div className="mt-1">
                    {renderAuditStatusBadge(selectedAuditLog.status)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Date & Time
                  </span>
                  <p className="font-mono font-medium text-slate-800 mt-1">
                    {selectedAuditLog.dateTime}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    User & Role
                  </span>
                  <p className="font-semibold text-slate-900 mt-1">
                    {selectedAuditLog.userName}{" "}
                    <span className="text-slate-500 font-normal">
                      ({selectedAuditLog.userRole})
                    </span>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    IP Address & Location
                  </span>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <code
                      spellCheck={false}
                      className="font-mono text-xs font-semibold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200/80 no-underline select-all"
                    >
                      {selectedAuditLog.ipAddress}
                    </code>
                    {selectedAuditLog.location && (
                      <span className="font-sans text-slate-500 text-[11px] font-normal">
                        ({selectedAuditLog.location})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Affected Entity
                </span>
                <p className="text-xs font-semibold text-slate-800 mt-1">
                  {selectedAuditLog.affectedEntity}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Complete Action Description
                </span>
                <p className="text-xs text-slate-700 leading-relaxed mt-1">
                  {selectedAuditLog.description}
                </p>
              </div>

              {selectedAuditLog.metadata && Object.keys(selectedAuditLog.metadata).length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Available Metadata
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                    {Object.entries(selectedAuditLog.metadata).map(([key, value]) => (
                      <div
                        key={key}
                        className="px-3 py-2 rounded-lg bg-white border border-slate-200/80 flex flex-col justify-between"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </span>
                        <span className="font-mono text-xs font-medium text-slate-800 break-all mt-0.5">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(selectedAuditLog.activityId);
                    setAuditToast({
                      type: "success",
                      message: `Activity ID ${selectedAuditLog.activityId} copied to clipboard!`,
                    });
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold cursor-pointer transition-colors"
                >
                  Copy Activity ID
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAuditLog(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 font-semibold text-white cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Audit Logs
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Comprehensive audit trail tracking tenant creation, approvals, subscription updates, login attempts, platform setting changes, and user management actions.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleExportAuditLogs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Logs</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {auditSummaryCards.map((card, idx) => {
            const IconComponent = card.icon;
            return (
              <div
                key={idx}
                className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.label}
                  </span>
                  <div className={"p-2 rounded-xl " + card.iconBg}>
                    <IconComponent className="w-4.5 h-4.5" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {card.value}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                        card.trendType === "positive"
                          ? "bg-emerald-50 text-emerald-700"
                          : card.trendType === "warning"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      )}
                    >
                      {card.trendType === "positive" && (
                        <TrendingUp className="w-3 h-3" />
                      )}
                      {card.trend}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {card.description}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-bold text-slate-900">
                  Activity Overview
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {filteredAuditLogs.length} Events
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Rows per page:</span>
                <ThemedSelect
                  value={auditPageSize}
                  onChange={(val) => {
                    setAuditPageSize(Number(val));
                    setAuditCurrentPage(1);
                  }}
                  options={AUDIT_PAGE_SIZE_OPTIONS}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditSearchQuery}
                  onChange={(e) => {
                    setAuditSearchQuery(e.target.value);
                    setAuditCurrentPage(1);
                  }}
                  placeholder="Search Activity ID, user, action, IP, entity..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
                {auditSearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuditSearchQuery("");
                      setAuditCurrentPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <ThemedSelect
                value={auditDateFilter}
                onChange={(val) => {
                  setAuditDateFilter(val);
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_DATE_OPTIONS}
              />

              <ThemedSelect
                value={auditRoleFilter}
                onChange={(val) => {
                  setAuditRoleFilter(val);
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_ROLE_OPTIONS}
              />

              <ThemedSelect
                value={auditModuleFilter}
                onChange={(val) => {
                  setAuditModuleFilter(val);
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_MODULE_OPTIONS}
              />

              <ThemedSelect
                value={auditTypeFilter}
                onChange={(val) => {
                  setAuditTypeFilter(val);
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_TYPE_OPTIONS}
              />

              <ThemedSelect
                value={auditStatusFilter}
                onChange={(val) => {
                  setAuditStatusFilter(val);
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_STATUS_OPTIONS}
              />

              {(auditSearchQuery || auditStatusFilter !== "ALL" || auditModuleFilter !== "ALL" || auditRoleFilter !== "ALL" || auditTypeFilter !== "ALL" || auditDateFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={handleResetAuditFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  {renderSortableHeader("activityId", "Activity ID")}
                  {renderSortableHeader("userName", "User Name")}
                  {renderSortableHeader("userRole", "User Role")}
                  {renderSortableHeader("actionPerformed", "Action Performed")}
                  {renderSortableHeader("module", "Module")}
                  {renderSortableHeader("status", "Status")}
                  <th className="px-4 py-3.5 text-right font-semibold text-[11px] uppercase tracking-wider text-slate-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <SearchX className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">No audit records found</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search keywords.</p>
                      <button
                        type="button"
                        onClick={handleResetAuditFilters}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear All Filters</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  paginatedAuditLogs.map((log) => (
                    <tr key={log.activityId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                        {log.activityId}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 whitespace-nowrap">{log.userName}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60">
                          {log.userRole}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 min-w-[200px]">
                        <div className="font-semibold text-slate-900 leading-tight">{log.actionPerformed}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{log.activityType}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {log.module}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {renderAuditStatusBadge(log.status)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedAuditLog(log)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 font-semibold text-xs cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-900">{filteredAuditLogs.length === 0 ? 0 : (auditCurrentPage - 1) * auditPageSize + 1}</span> to <span className="font-semibold text-slate-900">{Math.min(auditCurrentPage * auditPageSize, filteredAuditLogs.length)}</span> of <span className="font-semibold text-slate-900">{filteredAuditLogs.length}</span> activities
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={auditCurrentPage === 1}
                onClick={() => setAuditCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: auditTotalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setAuditCurrentPage(pageNum)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      auditCurrentPage === pageNum
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={auditCurrentPage >= auditTotalPages}
                onClick={() => setAuditCurrentPage((p) => Math.min(auditTotalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  
}
