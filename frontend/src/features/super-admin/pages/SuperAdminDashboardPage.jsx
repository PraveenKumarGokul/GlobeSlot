import { useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  Eye,
  FileText,
  Pencil,
  PieChart,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import PlatformStats from "../components/PlatformStats.jsx";
import {
  tenantService,
  appointmentService,
  paymentService,
} from "../../../services/index.js";

const initialTenants = [
  {
    id: "TEN-8841",
    name: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    contact: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    plan: "Enterprise",
    status: "Active",
    usersCount: 42,
    registrationDate: "Oct 14, 2026",
  },
  {
    id: "TEN-8835",
    name: "Studio North",
    domain: "studionorth.globeslot.io",
    contact: "Marcus Vance",
    email: "marcus@studionorth.design",
    plan: "Pro",
    status: "Active",
    usersCount: 19,
    registrationDate: "Oct 11, 2026",
  },
  {
    id: "TEN-8828",
    name: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    contact: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro",
    status: "Pending",
    usersCount: 14,
    registrationDate: "Oct 25, 2026",
  },
  {
    id: "TEN-8812",
    name: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    contact: "Julian Drake",
    email: "julian@atlasconsulting.io",
    plan: "Enterprise",
    status: "Suspended",
    usersCount: 56,
    registrationDate: "Sep 29, 2026",
  },
  {
    id: "TEN-8804",
    name: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    contact: "Maya Patel",
    email: "maya@bloomwellness.com",
    plan: "Starter",
    status: "Active",
    usersCount: 8,
    registrationDate: "Sep 18, 2026",
  },
  {
    id: "TEN-8796",
    name: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    contact: "Robert Sterling",
    email: "r.sterling@apexlegal.com",
    plan: "Enterprise",
    status: "Active",
    usersCount: 38,
    registrationDate: "Sep 08, 2026",
  },
  {
    id: "TEN-8788",
    name: "Nova Dental Specialists",
    domain: "novadental.globeslot.io",
    contact: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro",
    status: "Pending",
    usersCount: 11,
    registrationDate: "Oct 26, 2026",
  },
  {
    id: "TEN-8774",
    name: "Beacon Veterinary Care",
    domain: "beaconvet.globeslot.io",
    contact: "Sarah Jenkins",
    email: "s.jenkins@beaconvet.net",
    plan: "Starter",
    status: "Suspended",
    usersCount: 6,
    registrationDate: "Aug 24, 2026",
  },
  {
    id: "TEN-8761",
    name: "Zenith Therapy Collective",
    domain: "zeniththerapy.globeslot.io",
    contact: "Amara Finch",
    email: "amara@zeniththerapy.org",
    plan: "Pro",
    status: "Active",
    usersCount: 22,
    registrationDate: "Aug 12, 2026",
  },
  {
    id: "TEN-8750",
    name: "Aura Aesthetics Clinic",
    domain: "auraaesthetics.globeslot.io",
    contact: "Dr. Liam Thorne",
    email: "liam@auraaesthetics.io",
    plan: "Enterprise",
    status: "Active",
    usersCount: 31,
    registrationDate: "Jul 30, 2026",
  },
];

const initialApprovals = [
  {
    id: "TEN-8828",
    businessName: "Horizon Dental Specialists",
    contactName: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro Plan ($149/mo)",
    submittedAt: "18 mins ago",
    emailVerified: true,
  },
  {
    id: "TEN-8788",
    businessName: "Nova Dental Specialists",
    contactName: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro Plan ($149/mo)",
    submittedAt: "2 hours ago",
    emailVerified: true,
  },
  {
    id: "TEN-8862",
    businessName: "Summit Physical Therapy",
    contactName: "David Miller",
    email: "david@summitpt.org",
    plan: "Enterprise ($499/mo)",
    submittedAt: "5 hours ago",
    emailVerified: false,
  },
];

const growthPoints = [
  { month: "May", value: 74, x: 24, y: 110 },
  { month: "Jun", value: 86, x: 92, y: 92 },
  { month: "Jul", value: 98, x: 160, y: 74 },
  { month: "Aug", value: 110, x: 228, y: 56 },
  { month: "Sep", value: 119, x: 296, y: 40 },
  { month: "Oct", value: 128, x: 364, y: 22 },
];

function buildSmoothLinePath(points) {
  if (!points || points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const appointmentBars = [
  { month: "May", volume: "2,100", heightPercent: 44 },
  { month: "Jun", volume: "2,850", heightPercent: 58 },
  { month: "Jul", volume: "3,400", heightPercent: 68 },
  { month: "Aug", volume: "4,120", heightPercent: 80 },
  { month: "Sep", volume: "4,950", heightPercent: 92 },
  { month: "Oct", volume: "5,430", heightPercent: 100 },
];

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

const DATE_RANGE_OPTIONS = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "ytd", label: "Year to Date" },
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "PENDING", label: "Pending" },
  { value: "SUSPENDED", label: "Suspended" },
];

const PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "ENTERPRISE", label: "Enterprise" },
  { value: "PRO", label: "Pro" },
  { value: "STARTER", label: "Starter" },
];

function ThemedSelect({
  value,
  onChange,
  options,
  icon: Icon,
  placeholder,
  className = "",
  buttonClassName = "",
  menuClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const currentOption = options.find((opt) => opt.value === value);
  const label = currentOption ? currentOption.label : placeholder || value;

  return (
    <div className={`relative ${isOpen ? "z-50" : ""} ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`h-[34px] px-3 text-xs rounded-xl border bg-white flex items-center justify-between gap-2 text-slate-700 transition-all shadow-2xs cursor-pointer select-none whitespace-nowrap ${
          isOpen
            ? "border-blue-600 ring-2 ring-blue-600/20 text-slate-900"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className="font-semibold text-slate-700 truncate">{label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-blue-600" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute z-50 left-0 top-full mt-1.5 min-w-[150px] w-max max-w-xs bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 ${menuClassName}`}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <span className="whitespace-nowrap">{option.label}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

const initialSubscriptions = [
  {
    id: "SUB-9104",
    tenantId: "TEN-8841",
    tenantName: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    contact: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 14, 2025",
    renewalDate: "Nov 14, 2026",
    seatsUsed: 42,
    seatsLimit: 100,
    storageUsedGB: 84,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 4242",
    autoRenew: true,
  },
  {
    id: "SUB-9088",
    tenantId: "TEN-8835",
    tenantName: "Studio North",
    domain: "studionorth.globeslot.io",
    contact: "Marcus Vance",
    email: "marcus@studionorth.design",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 11, 2025",
    renewalDate: "Nov 11, 2026",
    seatsUsed: 19,
    seatsLimit: 35,
    storageUsedGB: 38,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 8812",
    autoRenew: true,
  },
  {
    id: "SUB-9072",
    tenantId: "TEN-8828",
    tenantName: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    contact: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro",
    billingCycle: "Annual",
    amount: 1490,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Nov 02, 2025",
    renewalDate: "Nov 02, 2026",
    seatsUsed: 14,
    seatsLimit: 35,
    storageUsedGB: 29,
    storageLimitGB: 75,
    paymentMethod: "Amex ending in 1049",
    autoRenew: false,
  },
  {
    id: "SUB-9065",
    tenantId: "TEN-8812",
    tenantName: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    contact: "Julian Drake",
    email: "julian@atlasconsulting.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Active",
    startDate: "Sep 29, 2025",
    renewalDate: "Nov 29, 2026",
    seatsUsed: 56,
    seatsLimit: 100,
    storageUsedGB: 112,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 9931 (Failed)",
    autoRenew: true,
  },
  {
    id: "SUB-9051",
    tenantId: "TEN-8804",
    tenantName: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    contact: "Maya Patel",
    email: "maya@bloomwellness.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 20, 2026",
    renewalDate: "Nov 04, 2026",
    seatsUsed: 5,
    seatsLimit: 10,
    storageUsedGB: 6,
    storageLimitGB: 20,
    paymentMethod: "Trial Card Auth",
    autoRenew: true,
  },
  {
    id: "SUB-9040",
    tenantId: "TEN-8796",
    tenantName: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    contact: "Robert Sterling",
    email: "r.sterling@apexlegal.com",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Sep 08, 2025",
    renewalDate: "Sep 08, 2027",
    seatsUsed: 38,
    seatsLimit: 100,
    storageUsedGB: 96,
    storageLimitGB: 250,
    paymentMethod: "Wire Transfer / ACH",
    autoRenew: true,
  },
  {
    id: "SUB-9033",
    tenantId: "TEN-8788",
    tenantName: "Nova Dental Specialists",
    domain: "novadental.globeslot.io",
    contact: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Nov 05, 2025",
    renewalDate: "Nov 05, 2026",
    seatsUsed: 11,
    seatsLimit: 35,
    storageUsedGB: 24,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 5541",
    autoRenew: false,
  },
  {
    id: "SUB-9024",
    tenantId: "TEN-8774",
    tenantName: "Beacon Veterinary Care",
    domain: "beaconvet.globeslot.io",
    contact: "Sarah Jenkins",
    email: "s.jenkins@beaconvet.net",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Expired",
    startDate: "Aug 24, 2025",
    renewalDate: "Oct 24, 2026",
    seatsUsed: 6,
    seatsLimit: 10,
    storageUsedGB: 8,
    storageLimitGB: 20,
    paymentMethod: "Visa ending in 1180 (Expired)",
    autoRenew: false,
  },
  {
    id: "SUB-9015",
    tenantId: "TEN-8761",
    tenantName: "Zenith Therapy Collective",
    domain: "zeniththerapy.globeslot.io",
    contact: "Amara Finch",
    email: "amara@zeniththerapy.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Aug 12, 2025",
    renewalDate: "Nov 12, 2026",
    seatsUsed: 22,
    seatsLimit: 35,
    storageUsedGB: 41,
    storageLimitGB: 75,
    paymentMethod: "Visa ending in 7091",
    autoRenew: true,
  },
  {
    id: "SUB-9008",
    tenantId: "TEN-8750",
    tenantName: "Aura Aesthetics Clinic",
    domain: "auraaesthetics.globeslot.io",
    contact: "Dr. Liam Thorne",
    email: "liam@auraaesthetics.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Jul 30, 2025",
    renewalDate: "Nov 30, 2026",
    seatsUsed: 31,
    seatsLimit: 100,
    storageUsedGB: 68,
    storageLimitGB: 250,
    paymentMethod: "Amex ending in 4492",
    autoRenew: true,
  },
  {
    id: "SUB-8992",
    tenantId: "TEN-8742",
    tenantName: "Summit Physical Therapy",
    domain: "summitpt.globeslot.io",
    contact: "David Miller",
    email: "david@summitpt.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 27, 2025",
    renewalDate: "Nov 27, 2026",
    seatsUsed: 16,
    seatsLimit: 35,
    storageUsedGB: 34,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 2045",
    autoRenew: true,
  },
  {
    id: "SUB-8980",
    tenantId: "TEN-8730",
    tenantName: "Vanguard Dynamics",
    domain: "vanguarddynamics.globeslot.io",
    contact: "Alicia Zhang",
    email: "alicia@vanguarddynamics.com",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Jun 15, 2025",
    renewalDate: "Jun 15, 2027",
    seatsUsed: 64,
    seatsLimit: 100,
    storageUsedGB: 154,
    storageLimitGB: 250,
    paymentMethod: "Wire Transfer / ACH",
    autoRenew: true,
  },
  {
    id: "SUB-8965",
    tenantId: "TEN-8715",
    tenantName: "Orion BioTech Labs",
    domain: "orionbiotech.globeslot.io",
    contact: "Dr. Gregory House",
    email: "ghouse@orionbiotech.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Cancelled",
    startDate: "Mar 10, 2025",
    renewalDate: "Nov 01, 2026",
    seatsUsed: 12,
    seatsLimit: 100,
    storageUsedGB: 45,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 0021",
    autoRenew: false,
  },
  {
    id: "SUB-8950",
    tenantId: "TEN-8702",
    tenantName: "Radiant Dental Studio",
    domain: "radiantdental.globeslot.io",
    contact: "Sophia Lin",
    email: "sophia@radiantdental.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 24, 2026",
    renewalDate: "Nov 08, 2026",
    seatsUsed: 3,
    seatsLimit: 10,
    storageUsedGB: 4,
    storageLimitGB: 20,
    paymentMethod: "Trial Card Auth",
    autoRenew: true,
  },
];

const initialPlanTiers = [
  {
    id: "PLAN-STARTER",
    name: "Starter",
    monthlyPrice: 49,
    annualPrice: 490,
    billingInterval: "Monthly or Annual",
    seats: "Up to 10 Seats",
    storage: "20 GB Cloud",
    apiQuota: "5,000 requests / day",
    description:
      "Essential appointment scheduling and customer booking for solo practitioners and boutique clinics.",
    features: [
      "Core Scheduling & Calendar Engine",
      "Standard Web Booking Portal",
      "Automated Email Confirmation & Reminders",
      "Single Location Support",
      "Standard Community Help Center SLA",
    ],
    popular: false,
    activeCount: 26,
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    id: "PLAN-PRO",
    name: "Pro",
    monthlyPrice: 149,
    annualPrice: 1490,
    billingInterval: "Monthly or Annual",
    seats: "Up to 35 Seats",
    storage: "75 GB Cloud",
    apiQuota: "25,000 requests / day",
    description:
      "High-performance suite for growing practices requiring custom domains, automated SMS, and team telemetry.",
    features: [
      "Multi-Provider Roster & Shift Matrix",
      "Automated SMS & WhatsApp Reminders",
      "Custom Vanity Subdomain & Branding",
      "Two-way Google & Outlook Sync",
      "Business Hours & Overtime Telemetry",
      "Priority 8-Hour Business Support SLA",
    ],
    popular: true,
    activeCount: 64,
    status: "Active",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "PLAN-ENTERPRISE",
    name: "Enterprise",
    monthlyPrice: 499,
    annualPrice: 4990,
    billingInterval: "Monthly or Annual",
    seats: "Unlimited Seats",
    storage: "500 GB Cloud",
    apiQuota: "Unlimited API & Webhooks",
    description:
      "Comprehensive compliance and enterprise infrastructure with dedicated compute namespaces and priority SLA.",
    features: [
      "Dedicated Database Namespace & Shard",
      "Custom Webhooks & REST API Integrations",
      "Enterprise Role-Based Access Control",
      "HIPAA & GDPR Compliance Audit Export",
      "Multi-Clinic Unified Billing Control",
      "24/7 Dedicated Account Manager SLA",
    ],
    popular: false,
    activeCount: 38,
    status: "Active",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
];

const SUB_PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "ENTERPRISE", label: "Enterprise" },
  { value: "PRO", label: "Pro" },
  { value: "STARTER", label: "Starter" },
];

const SUB_STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "TRIAL", label: "Trial" },
  { value: "EXPIRING_SOON", label: "Expiring Soon" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED", label: "Cancelled" },
];

const SUB_CYCLE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Cycles" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "ANNUAL", label: "Annual" },
];

const SUB_PAYMENT_FILTER_OPTIONS = [
  { value: "ALL", label: "All Payments" },
  { value: "PAID", label: "Paid" },
  { value: "PENDING_PAYMENT", label: "Pending Payment" },
];

const ANALYTICS_PERIOD_OPTIONS = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "ytd", label: "Year to Date" },
  { value: "all", label: "All Time" },
];

const ANALYTICS_STATUS_OPTIONS = [
  { value: "ALL", label: "All Appointment Statuses" },
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REJECTED", label: "Rejected" },
];

const ANALYTICS_CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Healthcare & Medical", label: "Healthcare & Medical" },
  { value: "Design & Architecture", label: "Design & Architecture" },
  { value: "Dental Specialists", label: "Dental Specialists" },
  { value: "Management Consulting", label: "Management Consulting" },
  { value: "Health & Fitness", label: "Health & Fitness" },
  { value: "Legal & Compliance", label: "Legal & Compliance" },
  { value: "Technology & Software", label: "Technology & Software" },
  { value: "Veterinary Medicine", label: "Veterinary Medicine" },
  { value: "Logistics & Transport", label: "Logistics & Transport" },
  { value: "Biotechnology", label: "Biotechnology" },
];

const ANALYTICS_TENANT_OPTIONS = [
  { value: "ALL", label: "All Tenants" },
  { value: "TEN-8841", label: "Wellness Health" },
  { value: "TEN-8835", label: "Studio North" },
  { value: "TEN-8828", label: "Horizon Dental" },
  { value: "TEN-8812", label: "Atlas Consulting" },
  { value: "TEN-8804", label: "Bloom Wellness" },
  { value: "TEN-8796", label: "Apex Legal Solutions" },
  { value: "TEN-8781", label: "Nimbus Cloud Systems" },
  { value: "TEN-8765", label: "Pinecrest Veterinary" },
  { value: "TEN-8742", label: "Metro Transit Alliance" },
  { value: "TEN-8720", label: "Nova Biolabs" },
];

const ANALYTICS_MONTHS = [
  {
    month: "Jan",
    revenue: 78500,
    appointments: 16200,
    completed: 14904,
    pending: 810,
    cancelled: 324,
    rejected: 162,
    newTenants: 12,
    activeTenants: 104,
  },
  {
    month: "Feb",
    revenue: 82400,
    appointments: 17400,
    completed: 16008,
    pending: 870,
    cancelled: 348,
    rejected: 174,
    newTenants: 10,
    activeTenants: 109,
  },
  {
    month: "Mar",
    revenue: 89100,
    appointments: 19800,
    completed: 18414,
    pending: 990,
    cancelled: 277,
    rejected: 119,
    newTenants: 14,
    activeTenants: 114,
  },
  {
    month: "Apr",
    revenue: 94600,
    appointments: 21100,
    completed: 19623,
    pending: 1055,
    cancelled: 295,
    rejected: 127,
    newTenants: 9,
    activeTenants: 118,
  },
  {
    month: "May",
    revenue: 98900,
    appointments: 22600,
    completed: 21018,
    pending: 1130,
    cancelled: 316,
    rejected: 136,
    newTenants: 11,
    activeTenants: 122,
  },
  {
    month: "Jun",
    revenue: 105200,
    appointments: 23900,
    completed: 22227,
    pending: 1195,
    cancelled: 335,
    rejected: 143,
    newTenants: 13,
    activeTenants: 127,
  },
  {
    month: "Jul",
    revenue: 111400,
    appointments: 25100,
    completed: 23343,
    pending: 1255,
    cancelled: 351,
    rejected: 151,
    newTenants: 10,
    activeTenants: 131,
  },
  {
    month: "Aug",
    revenue: 118900,
    appointments: 26400,
    completed: 24552,
    pending: 1320,
    cancelled: 370,
    rejected: 158,
    newTenants: 12,
    activeTenants: 136,
  },
  {
    month: "Sep",
    revenue: 123800,
    appointments: 27200,
    completed: 25296,
    pending: 1360,
    cancelled: 381,
    rejected: 163,
    newTenants: 8,
    activeTenants: 139,
  },
  {
    month: "Oct",
    revenue: 128450,
    appointments: 28490,
    completed: 26495,
    pending: 1425,
    cancelled: 399,
    rejected: 171,
    newTenants: 11,
    activeTenants: 142,
  },
];

const ANALYTICS_TENANTS_DATA = [
  {
    id: "TEN-8841",
    name: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    category: "Healthcare & Medical",
    plan: "Enterprise",
    appointments: 4820,
    completed: 4434,
    pending: 241,
    cancelled: 96,
    rejected: 49,
    completionRate: 92.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8835",
    name: "Studio North",
    domain: "studionorth.globeslot.io",
    category: "Design & Architecture",
    plan: "Pro",
    appointments: 2150,
    completed: 1978,
    pending: 108,
    cancelled: 43,
    rejected: 21,
    completionRate: 92.0,
    revenue: 149,
    status: "Active",
  },
  {
    id: "TEN-8828",
    name: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    category: "Dental Specialists",
    plan: "Pro",
    appointments: 3410,
    completed: 3205,
    pending: 136,
    cancelled: 48,
    rejected: 21,
    completionRate: 94.0,
    revenue: 149,
    status: "Pending",
  },
  {
    id: "TEN-8812",
    name: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    category: "Management Consulting",
    plan: "Enterprise",
    appointments: 5120,
    completed: 4812,
    pending: 180,
    cancelled: 82,
    rejected: 46,
    completionRate: 94.0,
    revenue: 499,
    status: "Suspended",
  },
  {
    id: "TEN-8804",
    name: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    category: "Health & Fitness",
    plan: "Starter",
    appointments: 1280,
    completed: 1152,
    pending: 78,
    cancelled: 32,
    rejected: 18,
    completionRate: 90.0,
    revenue: 49,
    status: "Active",
  },
  {
    id: "TEN-8796",
    name: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    category: "Legal & Compliance",
    plan: "Enterprise",
    appointments: 4390,
    completed: 4126,
    pending: 164,
    cancelled: 65,
    rejected: 35,
    completionRate: 94.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8781",
    name: "Nimbus Cloud Systems",
    domain: "nimbus.globeslot.io",
    category: "Technology & Software",
    plan: "Enterprise",
    appointments: 6240,
    completed: 5928,
    pending: 195,
    cancelled: 75,
    rejected: 42,
    completionRate: 95.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8765",
    name: "Pinecrest Veterinary",
    domain: "pinecrestvet.globeslot.io",
    category: "Veterinary Medicine",
    plan: "Pro",
    appointments: 2890,
    completed: 2658,
    pending: 142,
    cancelled: 58,
    rejected: 32,
    completionRate: 92.0,
    revenue: 149,
    status: "Active",
  },
  {
    id: "TEN-8742",
    name: "Metro Transit Alliance",
    domain: "metrotransit.globeslot.io",
    category: "Logistics & Transport",
    plan: "Enterprise",
    appointments: 3750,
    completed: 3487,
    pending: 162,
    cancelled: 68,
    rejected: 33,
    completionRate: 93.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8720",
    name: "Nova Biolabs",
    domain: "novabiolabs.globeslot.io",
    category: "Biotechnology",
    plan: "Enterprise",
    appointments: 4440,
    completed: 4173,
    pending: 172,
    cancelled: 62,
    rejected: 33,
    completionRate: 94.0,
    revenue: 499,
    status: "Active",
  },
];
export default function SuperAdminDashboardPage() {
  const location = useLocation();
  const isSubscriptions = location.pathname.startsWith(
    "/super-admin/subscriptions",
  );
  const isAnalytics =
    location.pathname.startsWith("/super-admin/analytics") ||
    location.pathname.startsWith("/super-admin/reports");
  const isAuditLogs = location.pathname.startsWith(
    "/super-admin/audit-logs",
  );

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
        const now = Date.now();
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

  const auditTotalPages = Math.max(1, Math.ceil(filteredAuditLogs.length / auditPageSize));

  const paginatedAuditLogs = useMemo(() => {
    const start = (auditCurrentPage - 1) * auditPageSize;
    return filteredAuditLogs.slice(start, start + auditPageSize);
  }, [filteredAuditLogs, auditCurrentPage, auditPageSize]);
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [planTiers, setPlanTiers] = useState(initialPlanTiers);
  const [subSearchQuery, setSubSearchQuery] = useState("");
  const [subPlanFilter, setSubPlanFilter] = useState("ALL");
  const [subStatusFilter, setSubStatusFilter] = useState("ALL");
  const [subCycleFilter, setSubCycleFilter] = useState("ALL");
  const [subPaymentFilter, setSubPaymentFilter] = useState("ALL");
  const [subCurrentPage, setSubCurrentPage] = useState(1);
  const subPageSize = 6;

  const [selectedSub, setSelectedSub] = useState(null);
  const [editingSub, setEditingSub] = useState(null);
  const [changePlanSub, setChangePlanSub] = useState(null);
  const [selectedTierForChange, setSelectedTierForChange] = useState("Pro");

  const [viewingPlan, setViewingPlan] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);
  const [managingPlan, setManagingPlan] = useState(null);

  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({
    name: "",
    monthlyPrice: "",
    annualPrice: "",
    billingInterval: "Monthly or Annual",
    status: "Active",
    seats: "",
    storage: "",
    apiQuota: "",
    description: "",
    features: "",
  });

  const [openSubActionId, setOpenSubActionId] = useState(null);
  const [subToast, setSubToast] = useState(null);
  const [cancelSubTarget, setCancelSubTarget] = useState(null);
  const [isCancellingSub, setIsCancellingSub] = useState(false);
  const [cancelReason, setCancelReason] = useState(
    "Client requested termination",
  );
  const [cancelConfirmedNotified, setCancelConfirmedNotified] = useState(true);
  const [renewSubTarget, setRenewSubTarget] = useState(null);
  const [isRenewingSub, setIsRenewingSub] = useState(false);
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [isSavingSub, setIsSavingSub] = useState(false);
  const [analyticsPeriod, setAnalyticsPeriod] = useState("30d");
  const [analyticsToast, setAnalyticsToast] = useState(null);
  const [analyticsActiveMonth, setAnalyticsActiveMonth] = useState(null);
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState("");
  const [analyticsPlanFilter, setAnalyticsPlanFilter] = useState("ALL");
  const [analyticsTenantFilter, setAnalyticsTenantFilter] = useState("ALL");
  const [analyticsStatusFilter, setAnalyticsStatusFilter] = useState("ALL");
  const [analyticsCategoryFilter, setAnalyticsCategoryFilter] = useState("ALL");
  const [analyticsTablePage, setAnalyticsTablePage] = useState(1);
  const [analyticsSortField, setAnalyticsSortField] = useState("appointments");
  const [analyticsSortDirection, setAnalyticsSortDirection] = useState("desc");
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  const triggerAnalyticsToast = (message, type = "success") => {
    setAnalyticsToast({ message, type });
    setTimeout(() => {
      setAnalyticsToast(null);
    }, 3500);
  };

  useEffect(() => {
    if (!isAnalytics) return;
    let isMounted = true;

    Promise.allSettled([
      tenantService.getAll ? tenantService.getAll() : Promise.resolve(null),
      appointmentService.getAll
        ? appointmentService.getAll()
        : Promise.resolve(null),
      paymentService.getPaymentHistory
        ? paymentService.getPaymentHistory()
        : Promise.resolve(null),
    ])
      .then(([tenantRes]) => {
        if (!isMounted) return;
          tenantRes.status === "fulfilled" && tenantRes.value?.data;
        setIsAnalyticsLoading(false);
      })
      .catch(() => {
        if (isMounted) {
          setIsAnalyticsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isAnalytics, analyticsPeriod]);

  const handleExportAnalyticsReport = (format = "csv") => {
    setIsExportMenuOpen(false);
    if (format === "pdf") {
      triggerAnalyticsToast("Preparing printable PDF report...");
      setTimeout(() => {
        window.print();
      }, 300);
      return;
    }

    const headers = [
      "Tenant Name",
      "Domain",
      "Category",
      "Plan Tier",
      "Appointments",
      "Completion Rate (%)",
      "Monthly Revenue ($)",
      "Status",
    ];
    const rows = ANALYTICS_TENANTS_DATA.map((t) => [
      t.name,
      t.domain,
      t.category,
      t.plan,
      t.appointments,
      `${t.completionRate}%`,
      `${t.revenue}`,
      t.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map((e) => e.map((c) => `"${c}"`).join(",")),
      ].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `platform-analytics-${analyticsPeriod}-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerAnalyticsToast("Analytics report exported successfully as CSV!");
  };

  const [dateRange, setDateRange] = useState("30d");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [tenants, setTenants] = useState(initialTenants);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeBar, setActiveBar] = useState(null);
  const [activeGrowthPoint, setActiveGrowthPoint] = useState(null);

  const triggerSubToast = (message, type = "success") => {
    setSubToast({ message, type });
    setTimeout(() => {
      setSubToast(null);
    }, 3500);
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newPlanForm.name.trim()) return;

    setIsCreatingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    const newTier = {
      id: `PLAN-${newPlanForm.name.toUpperCase().replace(/[^A-Z0-9]/g, "") || Date.now()}`,
      name: newPlanForm.name.trim(),
      monthlyPrice: Number(newPlanForm.monthlyPrice) || 99,
      annualPrice:
        Number(newPlanForm.annualPrice) ||
        (Number(newPlanForm.monthlyPrice) || 99) * 10,
      billingInterval: newPlanForm.billingInterval || "Monthly or Annual",
      status: newPlanForm.status || "Active",
      seats: newPlanForm.seats.trim() || "20 Seats",
      storage: newPlanForm.storage.trim() || "50 GB Cloud",
      apiQuota: newPlanForm.apiQuota.trim() || "15,000 requests / day",
      description:
        newPlanForm.description.trim() ||
        "Custom created subscription tier for specialized organizations.",
      features: newPlanForm.features
        ? Array.isArray(newPlanForm.features)
          ? newPlanForm.features
          : newPlanForm.features
              .split(",")
              .map((f) => f.trim())
              .filter(Boolean)
        : [
            "Custom Quota Allocation",
            "Standard API Access",
            "Email & SMS Telemetry",
          ],
      popular: false,
      activeCount: 0,
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    };

    setPlanTiers((prev) => [...prev, newTier]);
    setIsCreatingPlan(false);
    setIsCreatePlanOpen(false);
    setNewPlanForm({
      name: "",
      monthlyPrice: "",
      annualPrice: "",
      billingInterval: "Monthly or Annual",
      status: "Active",
      seats: "",
      storage: "",
      apiQuota: "",
      description: "",
      features: "",
    });
    triggerSubToast(
      `Plan tier "${newTier.name}" created successfully (Active session).`,
    );
  };

  const handleSaveEditPlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;

    setIsSavingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    setPlanTiers((prev) =>
      prev.map((tier) =>
        tier.id === editingPlan.id ? { ...editingPlan } : tier,
      ),
    );
    setIsSavingPlan(false);
    setEditingPlan(null);
    triggerSubToast(
      `Plan tier "${editingPlan.name}" updated successfully (Active session).`,
    );
  };

  const handleSaveManagePlan = async (e) => {
    e.preventDefault();
    if (!managingPlan) return;

    setIsSavingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    setPlanTiers((prev) =>
      prev.map((tier) =>
        tier.id === managingPlan.id ? { ...managingPlan } : tier,
      ),
    );
    setIsSavingPlan(false);
    setManagingPlan(null);
    triggerSubToast(
      `Management parameters for "${managingPlan.name}" saved (Active session).`,
    );
  };

  const handleSaveEditSub = async (e) => {
    e.preventDefault();
    if (!editingSub) return;

    setIsSavingSub(true);
    await new Promise((r) => setTimeout(r, 350));

    setSubscriptions((prev) =>
      prev.map((s) => (s.id === editingSub.id ? { ...editingSub } : s)),
    );
    setIsSavingSub(false);
    if (selectedSub && selectedSub.id === editingSub.id) {
      setSelectedSub({ ...editingSub });
    }
    setEditingSub(null);
    triggerSubToast(
      `Subscription ${editingSub.id} details saved (Active session).`,
    );
  };

  const handleChangePlanTier = (sub) => {
    setChangePlanSub(sub);
    setSelectedTierForChange(sub.plan);
    setOpenSubActionId(null);
  };

  const handleConfirmChangePlan = async () => {
    if (!changePlanSub) return;

    setIsChangingPlan(true);
    await new Promise((r) => setTimeout(r, 400));

    const planObj = planTiers.find(
      (p) => p.name.toUpperCase() === selectedTierForChange.toUpperCase(),
    );
    const newPrice = planObj ? planObj.monthlyPrice : 149;
    const calculatedAmount =
      changePlanSub.billingCycle === "Annual" ? newPrice * 10 : newPrice;

    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === changePlanSub.id) {
          return {
            ...sub,
            plan: selectedTierForChange,
            amount: calculatedAmount,
          };
        }
        return sub;
      }),
    );

    if (selectedSub && selectedSub.id === changePlanSub.id) {
      setSelectedSub((prev) => ({
        ...prev,
        plan: selectedTierForChange,
        amount: calculatedAmount,
      }));
    }

    setIsChangingPlan(false);
    setChangePlanSub(null);
    triggerSubToast(
      `Plan tier for ${changePlanSub.tenantName} changed to ${selectedTierForChange} (Simulation mode).`,
    );
  };

  const handleOpenRenewDialog = (sub) => {
    setRenewSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmRenewSub = async () => {
    if (!renewSubTarget) return;

    setIsRenewingSub(true);
    await new Promise((r) => setTimeout(r, 450));

    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id === renewSubTarget.id) {
          return {
            ...item,
            renewalDate: "Nov 14, 2027",
            paymentStatus: "Paid",
            subscriptionStatus: "Active",
          };
        }
        return item;
      }),
    );

    if (selectedSub && selectedSub.id === renewSubTarget.id) {
      setSelectedSub((prev) => ({
        ...prev,
        renewalDate: "Nov 14, 2027",
        paymentStatus: "Paid",
        subscriptionStatus: "Active",
      }));
    }

    setIsRenewingSub(false);
    setRenewSubTarget(null);
    triggerSubToast(
      `Subscription for ${renewSubTarget.tenantName} renewed successfully until Nov 14, 2027 (Simulation mode).`,
    );
  };

  const handleOpenCancelDialog = (sub) => {
    setCancelSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmCancelSub = async () => {
    if (!cancelSubTarget) return;

    setIsCancellingSub(true);
    await new Promise((r) => setTimeout(r, 450));

    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id === cancelSubTarget.id) {
          return {
            ...item,
            subscriptionStatus: "Cancelled",
            autoRenew: false,
          };
        }
        return item;
      }),
    );

    if (selectedSub && selectedSub.id === cancelSubTarget.id) {
      setSelectedSub((prev) => ({
        ...prev,
        subscriptionStatus: "Cancelled",
        autoRenew: false,
      }));
    }

    setIsCancellingSub(false);
    setCancelSubTarget(null);
    triggerSubToast(
      `Cancelled subscription for ${cancelSubTarget.tenantName} (Simulation mode).`,
      "warning",
    );
  };

  const handleToggleAutoRenew = (subId) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === subId) {
          const nextState = !sub.autoRenew;
          triggerSubToast(
            `Auto-renewal ${nextState ? "enabled" : "disabled"} for ${sub.tenantName}.`,
          );
          return { ...sub, autoRenew: nextState };
        }
        return sub;
      }),
    );

    if (selectedSub && selectedSub.id === subId) {
      setSelectedSub((prev) => ({ ...prev, autoRenew: !prev.autoRenew }));
    }
  };

  const subSummary = useMemo(() => {
    const total = subscriptions.length;
    const active = subscriptions.filter(
      (s) => s.subscriptionStatus === "Active",
    ).length;
    const expiring = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expiring Soon",
    ).length;
    const pending = subscriptions.filter(
      (s) => s.paymentStatus === "Pending Payment",
    ).length;
    return { total, active, expiring, pending };
  }, [subscriptions]);
  const renewalStats = useMemo(() => {
    const upcoming = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expiring Soon",
    );
    const upcomingCount = upcoming.length;
    const upcomingValue = upcoming.reduce((acc, s) => acc + s.amount, 0);

    const paymentReview = subscriptions.filter(
      (s) => s.paymentStatus === "Pending Payment",
    );
    const paymentReviewCount = paymentReview.length;
    const paymentReviewValue = paymentReview.reduce(
      (acc, s) => acc + s.amount,
      0,
    );

    const expired = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expired",
    );
    const expiredCount = expired.length;

    return {
      upcomingCount,
      upcomingValue,
      paymentReviewCount,
      paymentReviewValue,
      expiredCount,
    };
  }, [subscriptions]);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((item) => {
      const q = subSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.tenantName.toLowerCase().includes(q) ||
        item.tenantId.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q);

      const matchesPlan =
        subPlanFilter === "ALL" || item.plan.toUpperCase() === subPlanFilter;

      const matchesStatus =
        subStatusFilter === "ALL" ||
        (subStatusFilter === "ACTIVE" &&
          item.subscriptionStatus === "Active") ||
        (subStatusFilter === "TRIAL" && item.subscriptionStatus === "Trial") ||
        (subStatusFilter === "EXPIRING_SOON" &&
          item.subscriptionStatus === "Expiring Soon") ||
        (subStatusFilter === "EXPIRED" &&
          item.subscriptionStatus === "Expired") ||
        (subStatusFilter === "CANCELLED" &&
          item.subscriptionStatus === "Cancelled");

      const matchesCycle =
        subCycleFilter === "ALL" ||
        item.billingCycle.toUpperCase() === subCycleFilter;

      const matchesPayment =
        subPaymentFilter === "ALL" ||
        (subPaymentFilter === "PAID" && item.paymentStatus === "Paid") ||
        (subPaymentFilter === "PENDING_PAYMENT" &&
          item.paymentStatus === "Pending Payment");

      return (
        matchesSearch &&
        matchesPlan &&
        matchesStatus &&
        matchesCycle &&
        matchesPayment
      );
    });
  }, [
    subscriptions,
    subSearchQuery,
    subPlanFilter,
    subStatusFilter,
    subCycleFilter,
    subPaymentFilter,
  ]);

  const totalSubPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / subPageSize),
  );
  const paginatedSubscriptions = useMemo(() => {
    const start = (subCurrentPage - 1) * subPageSize;
    return filteredSubscriptions.slice(start, start + subPageSize);
  }, [filteredSubscriptions, subCurrentPage, subPageSize]);
  const handleExportSubscriptions = () => {
    const headers = [
      "Business Name",
      "Tenant ID",
      "Subscription ID",
      "Plan",
      "Billing Cycle",
      "Start Date",
      "Renewal Date",
      "Amount",
      "Payment Status",
      "Subscription Status",
    ];
    const rows = filteredSubscriptions.map((s) => [
      `"${s.tenantName}"`,
      s.tenantId,
      s.id,
      s.plan,
      s.billingCycle,
      `"${s.startDate}"`,
      `"${s.renewalDate}"`,
      s.amount,
      s.paymentStatus,
      s.subscriptionStatus,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `globeslot-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerSubToast("Exported subscriptions CSV successfully!");
  };

  const subSummaryCards = [
    {
      label: "Total Subscriptions",
      value: subSummary.total.toString(),
      trend: "+14.8% vs last month",
      trendType: "positive",
      icon: CreditCard,
      iconBg: "bg-blue-50 text-blue-600",
      description: "Active & historical organizations",
    },
    {
      label: "Active Subscriptions",
      value: subSummary.active.toString(),
      trend: `${Math.round((subSummary.active / (subSummary.total || 1)) * 100)}% operational`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Current recurring revenue",
    },
    {
      label: "Expiring Soon",
      value: subSummary.expiring.toString(),
      trend: "Next 14 days",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Renewal notices dispatched",
    },
    {
      label: "Pending Payments",
      value: subSummary.pending.toString(),
      trend: "$3,850 awaiting capture",
      trendType: "danger",
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
      description: "Payment retry or manual check",
    },
  ];

  const itemsPerPage = 5;

  const stats = [
    {
      label: "Total Tenants",
      value: "128",
      change: "+12%",
      description: "vs last month",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Users",
      value: "4,520",
      change: "+8.4%",
      description: "vs last month",
      icon: Users,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Appointments",
      value: "24,850",
      change: "+24.6%",
      description: "vs last month",
      icon: Calendar,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Monthly Revenue",
      value: "$42,800",
      change: "+15.2%",
      description: "vs last month",
      icon: CreditCard,
      iconBg: "bg-sky-50 text-sky-600",
    },
    {
      label: "System Uptime",
      value: "99.98%",
      change: "Optimal",
      description: "30-day SLA",
      icon: Activity,
      iconBg: "bg-teal-50 text-teal-600",
    },
  ];

  const subscriptionPlans = [
    {
      name: "Professional",
      count: 64,
      percent: 50.0,
      color: "#3b82f6",
      bgClass: "bg-blue-500",
    },
    {
      name: "Enterprise",
      count: 38,
      percent: 29.7,
      color: "#8b5cf6",
      bgClass: "bg-purple-500",
    },
    {
      name: "Starter",
      count: 26,
      percent: 20.3,
      color: "#0ea5e9",
      bgClass: "bg-sky-500",
    },
  ];

  const platformSettingsOptions = [
    {
      title: "Global Configurations",
      subtitle: "Environment variables, domain mappings, and API quotas",
      icon: Sliders,
      path: "/super-admin/settings",
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      title: "Security Policies",
      subtitle: "Enforce multi-factor auth, session timeout, and IP allowlists",
      icon: ShieldCheck,
      path: "/super-admin/settings",
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Platform Notifications",
      subtitle: "Broadcast announcements, email digests, and webhook alerts",
      icon: Bell,
      path: "/super-admin/settings",
      iconBg: "bg-purple-50 text-purple-600",
    },
  ];

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
    }, 3200);
  };

  const handleExportReport = () => {
    const csvHeader =
      "Tenant ID,Business Name,Contact,Email,Plan,Status,Users,Registration Date\n";
    const csvRows = tenants
      .map(
        (t) =>
          `"${t.id}","${t.name}","${t.contact}","${t.email}","${t.plan}","${t.status}",${t.usersCount},"${t.registrationDate}"`,
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `reports-analytics-${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Report exported successfully as CSV");
  };

  const handleUpdateTenantStatus = (id, newStatus) => {
    setTenants((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item,
      ),
    );
    showToast(`Tenant ${id} status updated to ${newStatus}`);
  };

  const handleApproveRequest = (request) => {
    setApprovals((prev) => prev.filter((item) => item.id !== request.id));
    setTenants((prev) => {
      const exists = prev.some((t) => t.id === request.id);
      if (exists) return prev;
      return [
        {
          id: request.id,
          name: request.businessName,
          domain: `${request.businessName.toLowerCase().replace(/[^a-z0-9]/g, "")}.globeslot.io`,
          contact: request.ownerName,
          email: request.email,
          plan: request.plan.includes("Enterprise") ? "Enterprise" : "Pro",
          status: "Active",
          usersCount: 1,
          registrationDate: "Just now",
        },
        ...prev,
      ];
    });
    showToast(`Approved registration for ${request.businessName}`);
  };

  const handleRejectRequest = (request) => {
    setApprovals((prev) => prev.filter((item) => item.id !== request.id));
    showToast(`Rejected registration request for ${request.businessName}`);
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "ALL" ||
        tenant.status.toUpperCase() === statusFilter.toUpperCase();
      const matchesPlan =
        planFilter === "ALL" ||
        tenant.plan.toUpperCase() === planFilter.toUpperCase();
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTenants.length / itemsPerPage),
  );
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTenants, currentPage]);

  const linePath = useMemo(() => buildSmoothLinePath(growthPoints), []);
  const areaPath = useMemo(() => {
    if (!growthPoints.length) return "";
    return `${linePath} L ${growthPoints[growthPoints.length - 1].x} 135 L ${growthPoints[0].x} 135 Z`;
  }, [linePath]);

  if (isSubscriptions) {
    return (
      <div className="space-y-6">
        {subToast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
            {subToast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {subToast.type === "warning" && (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            {subToast.type === "error" && (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{subToast.message}</span>
            <button
              type="button"
              onClick={() => setSubToast(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isCreatePlanOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Plus className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Create New Subscription Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      Define tier parameters, quotas, and pricing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreatePlanOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePlan} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Enterprise Growth, Starter Plus"
                    value={newPlanForm.name}
                    onChange={(e) =>
                      setNewPlanForm({ ...newPlanForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Monthly Price ($)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 199"
                      value={newPlanForm.monthlyPrice}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          monthlyPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Annual Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 1990"
                      value={newPlanForm.annualPrice}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          annualPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Interval
                    </label>
                    <select
                      value={newPlanForm.billingInterval}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          billingInterval: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Monthly or Annual">
                        Monthly or Annual
                      </option>
                      <option value="Monthly">Monthly Only</option>
                      <option value="Annual">Annual Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Plan Status
                    </label>
                    <select
                      value={newPlanForm.status}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          status: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Active">Active (Public)</option>
                      <option value="Draft">Draft (Internal)</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Staff Seat Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Up to 50 Seats"
                      value={newPlanForm.seats}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          seats: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Cloud Storage Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 100 GB Cloud"
                      value={newPlanForm.storage}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          storage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    API Quota Limit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50,000 requests / day"
                    value={newPlanForm.apiQuota}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        apiQuota: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Key Features (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Custom Webhooks, Priority SLA, Unlimited SMS"
                    value={newPlanForm.features}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        features: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Description
                  </label>
                  <textarea
                    rows="2"
                    placeholder="Brief explanation of target organization and capabilities..."
                    value={newPlanForm.description}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatePlanOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isCreatingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Creating Tier...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Plan Tier</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-sm">
                    {viewingPlan.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {viewingPlan.name} Tier Overview
                    </h3>
                    <p className="text-xs text-slate-400">
                      {viewingPlan.activeCount} Active Subscriptions Enrolled
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Monthly Billing</span>
                  <p className="font-bold text-slate-900 text-sm">
                    ${viewingPlan.monthlyPrice} / month
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Annual Billing</span>
                  <p className="font-bold text-slate-900 text-sm">
                    ${viewingPlan.annualPrice} / year
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Staff Seats Limit</span>
                  <p className="font-semibold text-slate-800">
                    {viewingPlan.seats}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Cloud Storage Quota</span>
                  <p className="font-semibold text-slate-800">
                    {viewingPlan.storage}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <span className="text-slate-400">API Integration Quota</span>
                <p className="font-semibold text-slate-800">
                  {viewingPlan.apiQuota}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-700 block">
                  Included Features & SLA Capabilities
                </span>
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto">
                  {viewingPlan.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 rounded-lg bg-slate-50/80 border border-slate-100 text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  Plan ID: {viewingPlan.id}
                </span>
                <button
                  type="button"
                  onClick={() => setViewingPlan(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {editingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Pencil className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Edit {editingPlan.name} Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      Modify pricing models, limits, and parameters
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEditPlan}
                className="space-y-3.5 text-xs"
              >
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Monthly Price ($)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={editingPlan.monthlyPrice}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          monthlyPrice: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Annual Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingPlan.annualPrice}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          annualPrice: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Interval
                    </label>
                    <select
                      value={editingPlan.billingInterval || "Monthly or Annual"}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          billingInterval: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Monthly or Annual">
                        Monthly or Annual
                      </option>
                      <option value="Monthly">Monthly Only</option>
                      <option value="Annual">Annual Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Plan Status
                    </label>
                    <select
                      value={editingPlan.status || "Active"}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          status: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Active">Active (Public)</option>
                      <option value="Draft">Draft (Internal)</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Seats Quota
                    </label>
                    <input
                      type="text"
                      value={editingPlan.seats}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          seats: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Storage Quota
                    </label>
                    <input
                      type="text"
                      value={editingPlan.storage}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          storage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    API Quota Limit
                  </label>
                  <input
                    type="text"
                    value={editingPlan.apiQuota}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        apiQuota: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    value={editingPlan.description}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPlan(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isSavingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Plan Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {managingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                    <Sliders className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Manage {managingPlan.name} Tier
                    </h3>
                    <p className="text-xs text-slate-400">
                      Control lifecycle policies, SLA priority, and visibility
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setManagingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveManagePlan}
                className="space-y-4 text-xs"
              >
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      Tier Status & Visibility
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {managingPlan.status || "Active"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Active plans appear in the signup funnel and tenant
                    self-service portal.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      Featured Tier Flag
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setManagingPlan({
                          ...managingPlan,
                          popular: !managingPlan.popular,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        managingPlan.popular
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {managingPlan.popular ? "Highlighted" : "Standard"}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Highlighted tiers display a &quot;Most Popular&quot; badge
                    in customer upgrade flows.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setManagingPlan(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isSavingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Tier Policies</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {editingSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Pencil className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Edit Subscription Record
                    </h3>
                    <p className="text-xs text-slate-400">
                      {editingSub.tenantName} ({editingSub.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEditSub}
                className="space-y-3.5 text-xs"
              >
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={editingSub.email}
                    onChange={(e) =>
                      setEditingSub({ ...editingSub, email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Cycle
                    </label>
                    <select
                      value={editingSub.billingCycle}
                      onChange={(e) =>
                        setEditingSub({
                          ...editingSub,
                          billingCycle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Payment Status
                    </label>
                    <select
                      value={editingSub.paymentStatus}
                      onChange={(e) =>
                        setEditingSub({
                          ...editingSub,
                          paymentStatus: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending Payment">Pending Payment</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Subscription Status
                    </label>
                    <select
                      value={editingSub.subscriptionStatus}
                      onChange={(e) =>
                        setEditingSub({
                          ...editingSub,
                          subscriptionStatus: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Trial">Trial</option>
                      <option value="Expiring Soon">Expiring Soon</option>
                      <option value="Expired">Expired</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Renewal Date
                    </label>
                    <input
                      type="text"
                      value={editingSub.renewalDate}
                      onChange={(e) =>
                        setEditingSub({
                          ...editingSub,
                          renewalDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-800 block">
                      Automatic Recurring Billing
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Process payment automatically on renewal date
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSub({
                        ...editingSub,
                        autoRenew: !editingSub.autoRenew,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      editingSub.autoRenew
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {editingSub.autoRenew ? "Enabled" : "Disabled"}
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSub(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingSub}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isSavingSub ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Subscription</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {changePlanSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <CreditCard className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Change Subscription Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      {changePlanSub.tenantName} ({changePlanSub.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    Current Tier: {changePlanSub.plan} (${changePlanSub.amount}{" "}
                    / {changePlanSub.billingCycle})
                  </span>
                </div>
                <p className="text-[11px] text-blue-700/90 leading-relaxed">
                  Select a new plan tier below. New quotas and pricing will be
                  applied in session state immediately.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-700 block">
                  Select Target Plan Tier
                </span>
                <div className="space-y-2">
                  {planTiers.map((tier) => {
                    const isSelected =
                      selectedTierForChange.toUpperCase() ===
                      tier.name.toUpperCase();
                    const price =
                      changePlanSub.billingCycle === "Annual"
                        ? tier.annualPrice
                        : tier.monthlyPrice;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTierForChange(tier.name)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20 shadow-xs"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {tier.name}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                              {tier.seats}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {tier.storage} • {tier.apiQuota}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-900 block">
                            ${price}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            /{changePlanSub.billingCycle}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                <strong className="text-slate-700">Sandbox Notice:</strong> Plan
                upgrades or downgrades are updated in active session state for
                demonstration. No external gateway charges are incurred.
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isChangingPlan}
                  onClick={handleConfirmChangePlan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isChangingPlan ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Plan...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm Plan Change</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {renewSubTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <RefreshCw className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Process Subscription Renewal
                    </h3>
                    <p className="text-xs text-slate-400">
                      Extend tenure and record payment status
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRenewSubTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Organization:</span>
                    <span className="font-bold text-slate-900">
                      {renewSubTarget.tenantName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Plan Tier:</span>
                    <span className="font-semibold text-blue-600">
                      {renewSubTarget.plan} ({renewSubTarget.billingCycle})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Renewal Amount:</span>
                    <span className="font-bold text-emerald-600">
                      ${renewSubTarget.amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Current Expiry:</span>
                    <span className="font-mono text-slate-700">
                      {renewSubTarget.renewalDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Extended Renewal:</span>
                    <span className="font-mono text-emerald-700 font-bold">
                      Nov 14, 2027
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-[11px] text-emerald-800 leading-relaxed">
                  Renewing this subscription will record payment status as{" "}
                  <strong className="font-bold">Paid</strong> and status as{" "}
                  <strong className="font-bold">Active</strong> in local session
                  state.
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenewSubTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRenewingSub}
                  onClick={handleConfirmRenewSub}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isRenewingSub ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Renewing...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Confirm & Record Renewal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {cancelSubTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                    <AlertTriangle className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Cancel Subscription
                    </h3>
                    <p className="text-xs text-slate-400">
                      Confirm cancellation request
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelSubTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/60 space-y-2 text-rose-900">
                  <p className="font-semibold text-rose-800">
                    Are you sure you want to cancel the subscription for{" "}
                    {cancelSubTarget.tenantName}?
                  </p>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    Automatic recurring billing will be disabled immediately.
                    The tenant will retain platform access until their active
                    billing period ends on{" "}
                    <strong className="font-semibold">
                      {cancelSubTarget.renewalDate}
                    </strong>
                    .
                  </p>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Reason for Cancellation
                  </label>
                  <select
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-900 cursor-pointer"
                  >
                    <option value="Client requested termination">
                      Client requested termination
                    </option>
                    <option value="Payment default / Non-payment">
                      Payment default / Non-payment
                    </option>
                    <option value="Business restructuring">
                      Business restructuring
                    </option>
                    <option value="Switching to another tier">
                      Switching to another tier
                    </option>
                    <option value="Other administrative reason">
                      Other administrative reason
                    </option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-slate-600 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cancelConfirmedNotified}
                    onChange={(e) =>
                      setCancelConfirmedNotified(e.target.checked)
                    }
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span>Tenant administrator has been officially notified</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelSubTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Keep Subscription
                </button>
                <button
                  type="button"
                  disabled={isCancellingSub || !cancelConfirmedNotified}
                  onClick={handleConfirmCancelSub}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isCancellingSub ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Cancelling...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Confirm Cancellation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-100">
                    {selectedSub.tenantName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {selectedSub.tenantName}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      {selectedSub.id} • {selectedSub.tenantId}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">Plan Tier</span>
                  <p className="font-bold text-slate-900">{selectedSub.plan}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Billing Cycle
                  </span>
                  <p className="font-bold text-slate-900">
                    ${selectedSub.amount} ({selectedSub.billingCycle})
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Payment Status
                  </span>
                  <p className="font-bold text-emerald-600">
                    {selectedSub.paymentStatus}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Subscription Status
                  </span>
                  <p className="font-bold text-slate-800">
                    {selectedSub.subscriptionStatus}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">Start Date</span>
                  <p className="font-semibold text-slate-800">
                    {selectedSub.startDate}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Renewal Date
                  </span>
                  <p className="font-semibold text-slate-800">
                    {selectedSub.renewalDate}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Staff Seats Quota</span>
                    <span className="font-medium text-slate-500">
                      {selectedSub.seatsUsed} / {selectedSub.seatsLimit} Seats (
                      {Math.round(
                        (selectedSub.seatsUsed / selectedSub.seatsLimit) * 100,
                      )}
                      %)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((selectedSub.seatsUsed / selectedSub.seatsLimit) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Cloud Storage Usage</span>
                    <span className="font-medium text-slate-500">
                      {selectedSub.storageUsedGB} / {selectedSub.storageLimitGB}{" "}
                      GB (
                      {Math.round(
                        (selectedSub.storageUsedGB /
                          selectedSub.storageLimitGB) *
                          100,
                      )}
                      %)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((selectedSub.storageUsedGB / selectedSub.storageLimitGB) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700 font-medium">
                      {selectedSub.paymentMethod}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAutoRenew(selectedSub.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      selectedSub.autoRenew
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {selectedSub.autoRenew
                      ? "Auto-Renew: Active"
                      : "Auto-Renew: Disabled"}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenRenewDialog(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Renew
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChangePlanTier(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Change Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSub(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenCancelDialog(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel Plan
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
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
              Subscription & Plan Management
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Configure recurring tier pricing, oversee tenant subscription
              lifecycles, track renewal deadlines, and monitor platform
              recurring billing.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreatePlanOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Plan</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {subSummaryCards.map((card, idx) => {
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
                  <div className={`p-2 rounded-xl ${card.iconBg}`}>
                    <IconComponent className="w-4.5 h-4.5" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {card.value}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        card.trendType === "positive"
                          ? "bg-emerald-50 text-emerald-700"
                          : card.trendType === "warning"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      }`}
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

        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Subscription Plans Overview
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage pricing, quota allocations, and subscriber enrollment
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatePlanOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Custom Plan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {planTiers.map((tier) => (
              <div
                key={tier.id}
                className={`p-5 bg-white rounded-2xl border transition-all flex flex-col justify-between relative shadow-2xs ${
                  tier.popular
                    ? "border-blue-300 ring-2 ring-blue-500/10"
                    : "border-slate-200/80 hover:shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tier.badgeColor}`}
                    >
                      {tier.name} Plan
                    </span>
                    {tier.popular && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-2xs">
                        <Sparkles className="w-3 h-3" />
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-slate-900">
                        ${tier.monthlyPrice}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        / month
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                      or ${tier.annualPrice} / billed annually
                    </div>
                    <p className="text-xs text-slate-500 mt-2 min-h-[32px] leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Staff Limit:</span>
                      <span className="font-semibold text-slate-900">
                        {tier.seats}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Cloud Storage:</span>
                      <span className="font-semibold text-slate-900">
                        {tier.storage}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>API Quota:</span>
                      <span className="font-semibold text-slate-900 truncate max-w-[120px]">
                        {tier.apiQuota}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    {tier.features.slice(0, 4).map((feat, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      {tier.activeCount} Active Subscriptions
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSubPlanFilter(tier.name.toUpperCase());
                        setSubCurrentPage(1);
                      }}
                      className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer text-[11px]"
                    >
                      Filter &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setViewingPlan(tier)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3 text-slate-500" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPlan(tier)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3 text-slate-500" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setManagingPlan(tier)}
                      className="px-2 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Sliders className="w-3 h-3 text-blue-600" />
                      <span>Manage</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="p-5 bg-gradient-to-br from-blue-50/40 via-white to-indigo-50/40 rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-400 transition-all flex flex-col justify-between shadow-2xs">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Create New Plan
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Define custom enterprise quotas, regional pricing tiers, or
                    tailored multi-practice bundles.
                  </p>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreatePlanOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Launch New Plan</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-3">
            <h3 className="text-base font-bold text-slate-900">
              Renewal & Billing Overview
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Critical renewal deadlines, payment settlements, and policy
              actions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 bg-white rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white to-amber-50/30 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                    Upcoming Renewals
                  </span>
                  <div className="p-2 rounded-xl bg-amber-100/80 text-amber-700">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.upcomingCount} Subscriptions
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    ${renewalStats.upcomingValue.toLocaleString()} in renewals
                    within the next 14 days
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-amber-700">
                  Automatic renewal notice
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubStatusFilter("EXPIRING_SOON");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                >
                  View Upcoming &rarr;
                </button>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-rose-200/80 bg-gradient-to-br from-white to-rose-50/30 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                    Payment Review Required
                  </span>
                  <div className="p-2 rounded-xl bg-rose-100/80 text-rose-700">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.paymentReviewCount} Invoices
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    ${renewalStats.paymentReviewValue.toLocaleString()}{" "}
                    outstanding or pending bank settlement
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-rose-700">
                  Action required
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubPaymentFilter("PENDING_PAYMENT");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                >
                  Review Payments &rarr;
                </button>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Expired Plans
                  </span>
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.expiredCount} Subscriptions
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Grace period elapsed or tenant billing hold applied
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500">
                  Access limited
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubStatusFilter("EXPIRED");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  View Expired &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-20">
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">
                  Tenant Subscriptions Directory
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directory of organization subscription records, payment
                  statuses, and renewal actions
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Filter by business name, ID, domain..."
                    value={subSearchQuery}
                    onChange={(e) => {
                      setSubSearchQuery(e.target.value);
                      setSubCurrentPage(1);
                    }}
                    className="h-[34px] pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 w-44 sm:w-48 lg:w-56 transition-all"
                  />
                </div>

                <ThemedSelect
                  value={subPlanFilter}
                  onChange={(val) => {
                    setSubPlanFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PLAN_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subStatusFilter}
                  onChange={(val) => {
                    setSubStatusFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_STATUS_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subCycleFilter}
                  onChange={(val) => {
                    setSubCycleFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_CYCLE_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subPaymentFilter}
                  onChange={(val) => {
                    setSubPaymentFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PAYMENT_FILTER_OPTIONS}
                />

                <button
                  type="button"
                  onClick={handleExportSubscriptions}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Business Name</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Tenant ID
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Subscription Plan
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Billing Cycle
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Start Date
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Renewal Date
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Amount
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Payment Status
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Subscription Status
                    </th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                            <SearchX className="w-6 h-6" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">
                            No subscriptions found
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 text-center">
                            No subscription records match your search criteria
                            or active filters. Try resetting filters.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSubSearchQuery("");
                              setSubPlanFilter("ALL");
                              setSubStatusFilter("ALL");
                              setSubCycleFilter("ALL");
                              setSubPaymentFilter("ALL");
                              setSubCurrentPage(1);
                            }}
                            className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                          >
                            Reset All Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedSubscriptions.map((sub) => (
                      <tr
                        key={sub.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {sub.tenantName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 whitespace-nowrap">
                                {sub.tenantName}
                              </div>
                              <div className="text-[11px] text-slate-400 whitespace-nowrap">
                                {sub.domain}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                            {sub.tenantId}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.plan === "Enterprise"
                                ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                                : sub.plan === "Pro"
                                  ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                  : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            {sub.plan}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-600 font-medium">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-slate-50 text-slate-600 border border-slate-200/50 text-[11px] whitespace-nowrap">
                            {sub.billingCycle}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-500 font-medium">
                          {sub.startDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-500 font-medium">
                          {sub.renewalDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap font-semibold text-slate-900">
                          ${sub.amount.toLocaleString()}{" "}
                          <span className="text-[11px] text-slate-400 font-normal">
                            /{sub.billingCycle === "Annual" ? "yr" : "mo"}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.paymentStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : sub.paymentStatus === "Pending Payment"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : "bg-rose-50 text-rose-700 border border-rose-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                sub.paymentStatus === "Paid"
                                  ? "bg-emerald-500"
                                  : sub.paymentStatus === "Pending Payment"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                              }`}
                            />
                            {sub.paymentStatus}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.subscriptionStatus === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : sub.subscriptionStatus === "Trial"
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200/50"
                                  : sub.subscriptionStatus === "Expiring Soon"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                    : sub.subscriptionStatus === "Expired"
                                      ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                                      : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                sub.subscriptionStatus === "Active"
                                  ? "bg-emerald-500"
                                  : sub.subscriptionStatus === "Trial"
                                    ? "bg-indigo-500"
                                    : sub.subscriptionStatus === "Expiring Soon"
                                      ? "bg-amber-500"
                                      : sub.subscriptionStatus === "Expired"
                                        ? "bg-rose-500"
                                        : "bg-slate-400"
                              }`}
                            />
                            {sub.subscriptionStatus}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSubActionId(
                                  openSubActionId === sub.id ? null : sub.id,
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                                openSubActionId === sub.id
                                  ? "border-blue-400 bg-blue-50/70 text-blue-700 shadow-xs ring-2 ring-blue-100"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                              }`}
                              aria-label={`Actions for ${sub.tenantName}`}
                            >
                              <span>Actions</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                                  openSubActionId === sub.id
                                    ? "rotate-180 text-blue-600"
                                    : ""
                                }`}
                              />
                            </button>

                            {openSubActionId === sub.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-30"
                                  onClick={() => setOpenSubActionId(null)}
                                />
                                <div className="absolute right-0 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs animate-in fade-in zoom-in-95 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSub(sub);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>View Details</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSub(sub);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Edit Subscription</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setChangePlanSub(sub);
                                      setSelectedTierForChange(sub.plan);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Change Plan</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenRenewDialog(sub)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-emerald-600 hover:bg-emerald-50 font-medium cursor-pointer"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Renew</span>
                                  </button>
                                  <div className="my-1 border-t border-slate-100" />
                                  <button
                                    type="button"
                                    onClick={() => handleOpenCancelDialog(sub)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 font-medium cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel Subscription</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredSubscriptions.length === 0
                  ? 0
                  : (subCurrentPage - 1) * subPageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-700">
                {Math.min(
                  subCurrentPage * subPageSize,
                  filteredSubscriptions.length,
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {filteredSubscriptions.length}
              </span>{" "}
              subscriptions
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                disabled={subCurrentPage === 1}
                onClick={() =>
                  setSubCurrentPage((prev) => Math.max(1, prev - 1))
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalSubPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setSubCurrentPage(pageNum)}
                    className={`min-w-[32px] h-[32px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      subCurrentPage === pageNum
                        ? "bg-blue-600 text-white shadow-2xs"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={subCurrentPage >= totalSubPages}
                onClick={() =>
                  setSubCurrentPage((prev) => Math.min(totalSubPages, prev + 1))
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (isAnalytics) {
    const periodMultiplier =
      analyticsPeriod === "7d"
        ? 0.23
        : analyticsPeriod === "30d"
          ? 1.0
          : analyticsPeriod === "90d"
            ? 2.85
            : analyticsPeriod === "ytd"
              ? 8.6
              : 10.0;

    const filteredTenants = ANALYTICS_TENANTS_DATA.filter((item) => {
      const q = analyticsSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesTenant =
        analyticsTenantFilter === "ALL" ||
        item.id === analyticsTenantFilter ||
        item.name === analyticsTenantFilter;
      const matchesCategory =
        analyticsCategoryFilter === "ALL" ||
        item.category === analyticsCategoryFilter;
      const matchesPlan =
        analyticsPlanFilter === "ALL" ||
        item.plan.toUpperCase() === analyticsPlanFilter;
      const matchesStatus =
        analyticsStatusFilter === "ALL" ||
        (analyticsStatusFilter === "COMPLETED"
          ? item.completionRate >= 93
          : analyticsStatusFilter === "PENDING"
            ? item.pending > 150
            : analyticsStatusFilter === "CANCELLED"
              ? item.cancelled > 50
              : item.rejected > 30);
      return (
        matchesSearch &&
        matchesTenant &&
        matchesCategory &&
        matchesPlan &&
        matchesStatus
      );
    });

    const sortedTenants = [...filteredTenants].sort((a, b) => {
      let valA = a[analyticsSortField];
      let valB = b[analyticsSortField];
      if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      if (valA < valB) return analyticsSortDirection === "asc" ? -1 : 1;
      if (valA > valB) return analyticsSortDirection === "asc" ? 1 : -1;
      return 0;
    });

    const handleSort = (field) => {
      if (analyticsSortField === field) {
        setAnalyticsSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setAnalyticsSortField(field);
        setAnalyticsSortDirection("desc");
      }
      setAnalyticsTablePage(1);
    };

    const totalFilteredAppointments = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.appointments, 0) *
        periodMultiplier,
    );
    const totalFilteredCompleted = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.completed, 0) *
        periodMultiplier,
    );
    const totalFilteredPending = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.pending, 0) * periodMultiplier,
    );
    const totalFilteredCancelled = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.cancelled, 0) *
        periodMultiplier,
    );
    const totalFilteredRejected = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.rejected, 0) *
        periodMultiplier,
    );
    const totalFilteredRevenue = Math.round(
      filteredTenants.reduce((sum, t) => sum + t.revenue, 0) *
        (analyticsPeriod === "7d"
          ? 0.25
          : analyticsPeriod === "90d"
            ? 3
            : analyticsPeriod === "ytd"
              ? 10
              : 1) *
        (analyticsTenantFilter === "ALL" && analyticsCategoryFilter === "ALL"
          ? 257.4
          : 1),
    );

    const activeTenantsCount = filteredTenants.filter(
      (t) => t.status === "Active",
    ).length;
    const isSingleTenant = analyticsTenantFilter !== "ALL";

    const summaryMetrics = [
      {
        label: "Total Registered Tenants",
        value: isSingleTenant
          ? "1"
          : analyticsCategoryFilter !== "ALL"
            ? filteredTenants.length.toString()
            : "142",
        trend: "+12.5%",
        trendType: "positive",
        period: "vs previous period",
        icon: Building2,
        iconBg: "bg-blue-50 text-blue-600",
        description: isSingleTenant
          ? "Selected single organization"
          : "Across all tenant clusters",
      },
      {
        label: "Active Tenants",
        value: isSingleTenant
          ? filteredTenants[0]?.status === "Active"
            ? "1"
            : "0"
          : analyticsCategoryFilter !== "ALL"
            ? activeTenantsCount.toString()
            : "126",
        trend: "+8.4%",
        trendType: "positive",
        period: isSingleTenant
          ? "Operational status"
          : "88.7% operational rate",
        icon: Activity,
        iconBg: "bg-emerald-50 text-emerald-600",
        description: "Currently active organizations",
      },
      {
        label: "Total Appointments",
        value: totalFilteredAppointments.toLocaleString(),
        trend: "+19.2%",
        trendType: "positive",
        period: "vs previous period",
        icon: Calendar,
        iconBg: "bg-indigo-50 text-indigo-600",
        description: "Scheduled across clinics",
      },
      {
        label: "Total Revenue",
        value: `$${totalFilteredRevenue.toLocaleString()}`,
        trend: "+16.8%",
        trendType: "positive",
        period: "MRR + Annualized ARR",
        icon: CreditCard,
        iconBg: "bg-purple-50 text-purple-600",
        description: "Platform subscription billing",
      },
      {
        label: "Pending Approvals",
        value: isSingleTenant
          ? filteredTenants[0]?.status === "Pending"
            ? "1"
            : "0"
          : "7",
        trend: "-22.2%",
        trendType: "warning",
        period: "Requires review",
        icon: Clock,
        iconBg: "bg-amber-50 text-amber-600",
        description: "Awaiting platform audit",
      },
      {
        label: "Platform Growth",
        value: "26.4%",
        trend: "+4.2% MoM",
        trendType: "positive",
        period: "Net growth rate",
        icon: TrendingUp,
        iconBg: "bg-sky-50 text-sky-600",
        description: "Quarter-over-quarter expansion",
      },
    ];

    const appointmentsMax = 32000;
    const revenueMax = 145000;

    const dynamicChartData = ANALYTICS_MONTHS.map((m) => {
      const ratio =
        totalFilteredAppointments > 0 ? totalFilteredAppointments / 28490 : 1;
      const revRatio =
        totalFilteredRevenue > 0 ? totalFilteredRevenue / 128450 : 1;

      return {
        ...m,
        appointments: Math.max(10, Math.round(m.appointments * ratio)),
        completed: Math.max(8, Math.round(m.completed * ratio)),
        pending: Math.max(1, Math.round(m.pending * ratio)),
        cancelled: Math.max(1, Math.round(m.cancelled * ratio)),
        rejected: Math.max(1, Math.round(m.rejected * ratio)),
        revenue: Math.max(100, Math.round(m.revenue * revRatio)),
      };
    });

    const statusTotal = Math.max(
      1,
      totalFilteredCompleted +
        totalFilteredPending +
        totalFilteredCancelled +
        totalFilteredRejected,
    );
    const completedPct = Math.round(
      (totalFilteredCompleted / statusTotal) * 100,
    );
    const pendingPct = Math.round((totalFilteredPending / statusTotal) * 100);
    const cancelledPct = Math.round(
      (totalFilteredCancelled / statusTotal) * 100,
    );
    const rejectedPct = Math.max(
      1,
      100 - completedPct - pendingPct - cancelledPct,
    );

    const tablePageSize = 5;
    const totalTablePages = Math.max(
      1,
      Math.ceil(sortedTenants.length / tablePageSize),
    );
    const paginatedTenants = sortedTenants.slice(
      (analyticsTablePage - 1) * tablePageSize,
      analyticsTablePage * tablePageSize,
    );

    const hasActiveFilters =
      analyticsPeriod !== "30d" ||
      analyticsTenantFilter !== "ALL" ||
      analyticsStatusFilter !== "ALL" ||
      analyticsCategoryFilter !== "ALL" ||
      analyticsPlanFilter !== "ALL" ||
      analyticsSearchQuery.trim() !== "";

    const handleResetAnalyticsFilters = () => {
      setAnalyticsPeriod("30d");
      setAnalyticsTenantFilter("ALL");
      setAnalyticsStatusFilter("ALL");
      setAnalyticsCategoryFilter("ALL");
      setAnalyticsPlanFilter("ALL");
      setAnalyticsSearchQuery("");
      setAnalyticsTablePage(1);
      triggerAnalyticsToast("All analytics filters reset to default");
    };

    return (
      <div className="space-y-6">
        {analyticsToast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
            {analyticsToast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {analyticsToast.type === "warning" && (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{analyticsToast.message}</span>
            <button
              type="button"
              onClick={() => setAnalyticsToast(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                    Report &amp; Analytics
                  </h2>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Cross-tenant operational metrics, financial growth benchmarks,
              appointment volumes, and infrastructure telemetry across
              registered clusters.
            </p>
          </div>

          <div className="relative inline-block text-left shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="h-[34px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Report</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${isExportMenuOpen ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            {isExportMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsExportMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => handleExportAnalyticsReport("csv")}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>Download CSV Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportAnalyticsReport("pdf")}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-400" />
                    <span>Print / Save as PDF</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ThemedSelect
                icon={Calendar}
                value={analyticsPeriod}
                onChange={(val) => {
                  setAnalyticsPeriod(val);
                  setAnalyticsTablePage(1);
                  triggerAnalyticsToast(
                    `Period updated to ${val.toUpperCase()}`,
                  );
                }}
                options={ANALYTICS_PERIOD_OPTIONS}
              />

              <ThemedSelect
                icon={Building2}
                value={analyticsTenantFilter}
                onChange={(val) => {
                  setAnalyticsTenantFilter(val);
                  setAnalyticsTablePage(1);
                  triggerAnalyticsToast(`Tenant filter: ${val}`);
                }}
                options={ANALYTICS_TENANT_OPTIONS}
              />

              <ThemedSelect
                value={analyticsStatusFilter}
                onChange={(val) => {
                  setAnalyticsStatusFilter(val);
                  setAnalyticsTablePage(1);
                  triggerAnalyticsToast(`Status filter: ${val}`);
                }}
                options={ANALYTICS_STATUS_OPTIONS}
              />

              <ThemedSelect
                value={analyticsCategoryFilter}
                onChange={(val) => {
                  setAnalyticsCategoryFilter(val);
                  setAnalyticsTablePage(1);
                  triggerAnalyticsToast(`Category: ${val}`);
                }}
                options={ANALYTICS_CATEGORY_OPTIONS}
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search tenant or category..."
                  value={analyticsSearchQuery}
                  onChange={(e) => {
                    setAnalyticsSearchQuery(e.target.value);
                    setAnalyticsTablePage(1);
                  }}
                  className="h-[34px] pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 w-44 sm:w-52 transition-all"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAnalyticsFilters}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {isAnalyticsLoading ? (
          <div className="p-12 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="text-xs font-semibold text-slate-600">
              Retrieving platform performance telemetry...
            </span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {summaryMetrics.map((card, idx) => {
                const IconComponent = card.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider line-clamp-1">
                        {card.label}
                      </span>
                      <div className={`p-2 rounded-xl ${card.iconBg} shrink-0`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="text-2xl font-bold text-slate-900 tracking-tight">
                        {card.value}
                      </div>
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            card.trendType === "positive"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : card.trendType === "warning"
                                ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                : "bg-rose-50 text-rose-700 border border-rose-200/50"
                          }`}
                        >
                          {card.trendType === "positive" && (
                            <TrendingUp className="w-2.5 h-2.5" />
                          )}
                          {card.trend}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium truncate">
                          {card.period}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Appointments Overview
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Booking trends and booking throughput over time
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                    {totalFilteredAppointments.toLocaleString()} Total Bookings
                  </span>
                </div>

                <div className="relative pt-3 pb-1">
                  <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                    {dynamicChartData.map((item, idx) => {
                      const heightPercent = Math.min(
                        100,
                        Math.max(
                          12,
                          Math.round(
                            (item.appointments / appointmentsMax) * 100,
                          ),
                        ),
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} 2026:{" "}
                                {item.appointments.toLocaleString()} Bookings
                              </p>
                              <p className="text-emerald-400 text-[9px]">
                                {item.completed.toLocaleString()} Completed (
                                {Math.round(
                                  (item.completed /
                                    Math.max(1, item.appointments)) *
                                    100,
                                )}
                                %)
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40">
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${
                                isHovered
                                  ? "bg-blue-600 shadow-md shadow-blue-500/20"
                                  : "bg-blue-200 group-hover:bg-blue-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-blue-600" : "text-slate-400"}`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />{" "}
                      Bookings
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-200" />{" "}
                      Target Benchmark
                    </span>
                  </div>
                  <span className="font-semibold text-emerald-600">
                    +19.2% Growth Trajectory
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Tenant Growth
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      New organizations onboarded vs cumulative active tenants
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-semibold text-blue-600">
                      <span className="w-2 h-2 rounded-full bg-blue-600" /> New
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-600">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />{" "}
                      Active
                    </span>
                  </div>
                </div>

                <div className="relative pt-3 pb-1">
                  <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                    {dynamicChartData.map((item, idx) => {
                      const activeHeight = Math.min(
                        100,
                        Math.max(
                          15,
                          Math.round((item.activeTenants / 150) * 100),
                        ),
                      );
                      const newHeight = Math.min(
                        100,
                        Math.max(10, Math.round((item.newTenants / 18) * 100)),
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} 2026: {item.activeTenants} Active
                                Tenants
                              </p>
                              <p className="text-blue-300 text-[9px]">
                                +{item.newTenants} New Organizations Added
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40 gap-1">
                            <div
                              style={{ height: `${newHeight}%` }}
                              className={`w-1/2 max-w-[12px] rounded-t-sm transition-all duration-300 ${
                                isHovered
                                  ? "bg-blue-600"
                                  : "bg-blue-400 group-hover:bg-blue-500"
                              }`}
                            />
                            <div
                              style={{ height: `${activeHeight}%` }}
                              className={`w-1/2 max-w-[12px] rounded-t-sm transition-all duration-300 ${
                                isHovered
                                  ? "bg-emerald-600"
                                  : "bg-emerald-400 group-hover:bg-emerald-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-blue-600" : "text-slate-400"}`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="text-slate-400">
                    Total Pipeline: 142 Registered Organizations
                  </span>
                  <span className="font-semibold text-slate-700">
                    88.7% Retention Efficiency
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Appointment Status Analytics
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fulfillment and cancellation breakdown
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {completedPct}% Completion
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center py-2">
                  <div className="flex flex-col items-center justify-center relative">
                    <div className="w-36 h-36 rounded-full border-8 border-slate-100 relative flex items-center justify-center p-2">
                      <div className="w-full h-full rounded-full border-8 border-emerald-500 flex items-center justify-center">
                        <div className="text-center">
                          <span className="text-2xl font-extrabold text-slate-900 block">
                            {completedPct}%
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">
                            Completed
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                        <span className="font-semibold text-slate-800">
                          Completed
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">
                          {totalFilteredCompleted.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-semibold">
                          {completedPct}%
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                        <span className="font-semibold text-slate-800">
                          Pending
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">
                          {totalFilteredPending.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-blue-600 font-semibold">
                          {pendingPct}%
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                        <span className="font-semibold text-slate-800">
                          Cancelled
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">
                          {totalFilteredCancelled.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-amber-600 font-semibold">
                          {cancelledPct}%
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                        <span className="font-semibold text-slate-800">
                          Rejected
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">
                          {totalFilteredRejected.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-rose-600 font-semibold">
                          {rejectedPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Resolution Rate: 97.4%</span>
                  <span className="font-semibold text-slate-700">
                    Telemetry: Verified
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Revenue Analytics
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Recurring subscription trajectory and annualized run-rate
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
                    ${totalFilteredRevenue.toLocaleString()} MRR
                  </span>
                </div>

                <div className="relative pt-3 pb-1">
                  <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                    {dynamicChartData.map((item, idx) => {
                      const heightPercent = Math.min(
                        100,
                        Math.max(
                          15,
                          Math.round((item.revenue / revenueMax) * 100),
                        ),
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} 2026: $
                                {item.revenue.toLocaleString()}
                              </p>
                              <p className="text-purple-300 text-[9px]">
                                {item.growth} MoM Expansion
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40">
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${
                                isHovered
                                  ? "bg-purple-600 shadow-md shadow-purple-500/20"
                                  : "bg-purple-200 group-hover:bg-purple-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-purple-600" : "text-slate-400"}`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" />
                    <span>
                      Monthly Recurring ARR: $
                      {(totalFilteredRevenue * 12).toLocaleString()}
                    </span>
                  </span>
                  <span className="font-semibold text-emerald-600">
                    +16.8% Financial Growth
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Tenant Performance Table
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tenant organizations, booking completion rates, revenue
                      contribution, and status
                    </p>
                  </div>

                  <div className="text-xs text-slate-500 font-medium">
                    Showing {sortedTenants.length} matching organizations
                    (Sorted by {analyticsSortField}{" "}
                    {analyticsSortDirection.toUpperCase()})
                  </div>
                </div>

                <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th
                          onClick={() => handleSort("name")}
                          className="px-5 py-3.5 cursor-pointer hover:text-slate-900 transition-colors select-none"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Tenant Name</span>
                            <ArrowUpDown
                              className={`w-3 h-3 ${analyticsSortField === "name" ? "text-blue-600" : "text-slate-400"}`}
                            />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort("appointments")}
                          className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span>Total Appointments</span>
                            <ArrowUpDown
                              className={`w-3 h-3 ${analyticsSortField === "appointments" ? "text-blue-600" : "text-slate-400"}`}
                            />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort("completionRate")}
                          className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span>Completion Rate</span>
                            <ArrowUpDown
                              className={`w-3 h-3 ${analyticsSortField === "completionRate" ? "text-blue-600" : "text-slate-400"}`}
                            />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort("revenue")}
                          className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span>Revenue</span>
                            <ArrowUpDown
                              className={`w-3 h-3 ${analyticsSortField === "revenue" ? "text-blue-600" : "text-slate-400"}`}
                            />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort("status")}
                          className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span>Current Status</span>
                            <ArrowUpDown
                              className={`w-3 h-3 ${analyticsSortField === "status" ? "text-blue-600" : "text-slate-400"}`}
                            />
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedTenants.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-5 py-14 text-center">
                            <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                                <SearchX className="w-6 h-6" />
                              </div>
                              <h4 className="text-sm font-bold text-slate-900">
                                No organizations found
                              </h4>
                              <p className="text-xs text-slate-500 mt-1 text-center">
                                No tenant records match your selected criteria.
                                Try adjusting the search query, clearing
                                filters, or resetting to default.
                              </p>
                              <button
                                type="button"
                                onClick={handleResetAnalyticsFilters}
                                className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                              >
                                Reset All Filters
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        paginatedTenants.map((t) => (
                          <tr
                            key={t.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0 border border-blue-100">
                                  {t.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-900">
                                    {t.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    {t.domain} •{" "}
                                    <span className="text-slate-500 font-medium">
                                      {t.category}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-center whitespace-nowrap font-bold text-slate-800">
                              {t.appointments.toLocaleString()}
                            </td>
                            <td className="px-5 py-3.5 text-center whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                                  <div
                                    style={{ width: `${t.completionRate}%` }}
                                    className="h-full bg-emerald-500 rounded-full"
                                  />
                                </div>
                                <span className="font-semibold text-emerald-700 text-[11px]">
                                  {t.completionRate}%
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-center whitespace-nowrap font-bold text-slate-900">
                              ${t.revenue} / mo
                            </td>
                            <td className="px-5 py-3.5 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  t.status === "Active"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                    : t.status === "Pending"
                                      ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                      : "bg-rose-50 text-rose-700 border border-rose-200/50"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    t.status === "Active"
                                      ? "bg-emerald-500"
                                      : t.status === "Pending"
                                        ? "bg-amber-500"
                                        : "bg-rose-500"
                                  }`}
                                />
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
                <div>
                  Showing{" "}
                  <span className="font-semibold text-slate-700">
                    {sortedTenants.length === 0
                      ? 0
                      : (analyticsTablePage - 1) * tablePageSize + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-slate-700">
                    {Math.min(
                      analyticsTablePage * tablePageSize,
                      sortedTenants.length,
                    )}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700">
                    {sortedTenants.length}
                  </span>{" "}
                  tenants
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    type="button"
                    disabled={analyticsTablePage <= 1}
                    onClick={() =>
                      setAnalyticsTablePage((prev) => Math.max(1, prev - 1))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-slate-600 font-medium">
                    Page {analyticsTablePage} of {totalTablePages}
                  </span>
                  <button
                    type="button"
                    disabled={analyticsTablePage >= totalTablePages}
                    onClick={() =>
                      setAnalyticsTablePage((prev) =>
                        Math.min(totalTablePages, prev + 1),
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  const auditSummaryCards = [
    {
      label: "Total Activities",
      value: auditLogsData.length.toString(),
      icon: FileText,
      iconBg: "bg-blue-50 text-blue-600",
      trend: `${auditLogsData.length} Total`,
      trendType: "positive",
      description: "Recorded system events",
    },
    {
      label: "Successful Actions",
      value: auditLogsData.filter((l) => l.status === "Success").length.toString(),
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      trend: `${Math.round((auditLogsData.filter((l) => l.status === "Success").length / auditLogsData.length) * 100)}%`,
      trendType: "positive",
      description: "Verified operations",
    },
    {
      label: "Failed Actions",
      value: auditLogsData.filter((l) => l.status === "Failed").length.toString(),
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600",
      trend: "Attention needed",
      trendType: "negative",
      description: "Errors and rejected calls",
    },
    {
      label: "Warning Alerts",
      value: auditLogsData.filter((l) => l.status === "Warning").length.toString(),
      icon: AlertTriangle,
      iconBg: "bg-amber-50 text-amber-600",
      trend: "Flagged activities",
      trendType: "warning",
      description: "Security & compliance notices",
    },
  ];

  const handleExportAuditLogs = () => {
    const headers = [
      "Activity ID",
      "User Name",
      "User Role",
      "Action Performed",
      "Activity Type",
      "Module",
      "IP Address",
      "Date and Time",
      "Status",
      "Affected Entity",
      "Description",
    ];
    const rows = filteredAuditLogs.map((log) => [
      log.activityId,
      '"' + (log.userName || "").replace(/"/g, '""') + '"',
      '"' + (log.userRole || "").replace(/"/g, '""') + '"',
      '"' + (log.actionPerformed || "").replace(/"/g, '""') + '"',
      '"' + (log.activityType || "").replace(/"/g, '""') + '"',
      '"' + (log.module || "").replace(/"/g, '""') + '"',
      '"' + (log.ipAddress || "").replace(/"/g, '""') + '"',
      '"' + (log.dateTime || "").replace(/"/g, '""') + '"',
      '"' + (log.status || "").replace(/"/g, '""') + '"',
      '"' + (log.affectedEntity || "").replace(/"/g, '""') + '"',
      '"' + (log.description || "").replace(/"/g, '""') + '"',
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "audit-logs-export-" + Date.now() + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setAuditToast({
      type: "success",
      message: "Exported " + filteredAuditLogs.length + " audit log entries (CSV format).",
    });
  };

  const renderAuditStatusBadge = (status) => {
    if (status === "Success") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Success</span>
        </span>
      );
    }
    if (status === "Failed") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>Failed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Warning</span>
      </span>
    );
  };

  const renderSortableHeader = (field, label, align = "left") => {
    const isActive = auditSortField === field;
    return (
      <th
        className={`px-4 py-3.5 cursor-pointer select-none group hover:bg-slate-100/80 transition-colors ${
          align === "right" ? "text-right" : "text-left"
        }`}
        onClick={() => handleAuditSort(field)}
      >
        <div
          className={`inline-flex items-center gap-1.5 font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap ${
            isActive ? "text-blue-600 font-bold" : "text-slate-600 group-hover:text-slate-900"
          } ${align === "right" ? "justify-end" : "justify-start"}`}
        >
          <span>{label}</span>
          {isActive ? (
            auditSortOrder === "asc" ? (
              <ArrowUp className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            ) : (
              <ArrowDown className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 text-slate-300 opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
          )}
        </div>
      </th>
    );
  };

  if (isAuditLogs) {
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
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
                <select
                  value={auditPageSize}
                  onChange={(e) => {
                    setAuditPageSize(Number(e.target.value));
                    setAuditCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                >
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                </select>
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

              <select
                value={auditDateFilter}
                onChange={(e) => {
                  setAuditDateFilter(e.target.value);
                  setAuditCurrentPage(1);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="ALL">All Time</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>

              <select
                value={auditRoleFilter}
                onChange={(e) => {
                  setAuditRoleFilter(e.target.value);
                  setAuditCurrentPage(1);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="ALL">All Roles</option>
                <option value="Super Admin">Super Admin</option>
                <option value="Tenant Admin">Tenant Admin</option>
                <option value="SecOps">SecOps</option>
                <option value="System Automation">System Automation</option>
                <option value="Staff">Staff</option>
                <option value="Anonymous Client">Anonymous Client</option>
              </select>

              <select
                value={auditModuleFilter}
                onChange={(e) => {
                  setAuditModuleFilter(e.target.value);
                  setAuditCurrentPage(1);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="ALL">All Modules</option>
                <option value="Tenant Management">Tenant Management</option>
                <option value="Subscriptions & Billing">Subscriptions & Billing</option>
                <option value="Security & Authentication">Security & Authentication</option>
                <option value="Platform Settings">Platform Settings</option>
                <option value="User Management">User Management</option>
              </select>

              <select
                value={auditTypeFilter}
                onChange={(e) => {
                  setAuditTypeFilter(e.target.value);
                  setAuditCurrentPage(1);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="ALL">All Activity Types</option>
                <option value="Tenant Creation">Tenant Creation</option>
                <option value="Tenant Approval">Tenant Approval</option>
                <option value="Subscription Updates">Subscription Updates</option>
                <option value="Login Attempts">Login Attempts</option>
                <option value="Platform Setting Changes">Platform Setting Changes</option>
                <option value="User Management Actions">User Management Actions</option>
              </select>

              <select
                value={auditStatusFilter}
                onChange={(e) => {
                  setAuditStatusFilter(e.target.value);
                  setAuditCurrentPage(1);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="Success">Success</option>
                <option value="Failed">Failed</option>
                <option value="Warning">Warning</option>
              </select>

              {(auditSearchQuery || auditStatusFilter !== "ALL" || auditModuleFilter !== "ALL" || auditRoleFilter !== "ALL" || auditTypeFilter !== "ALL" || auditDateFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setAuditSearchQuery("");
                    setAuditStatusFilter("ALL");
                    setAuditModuleFilter("ALL");
                    setAuditRoleFilter("ALL");
                    setAuditTypeFilter("ALL");
                    setAuditDateFilter("ALL");
                    setAuditCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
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
                        onClick={() => {
                          setAuditSearchQuery("");
                          setAuditStatusFilter("ALL");
                          setAuditModuleFilter("ALL");
                          setAuditRoleFilter("ALL");
                          setAuditTypeFilter("ALL");
                          setAuditDateFilter("ALL");
                          setAuditCurrentPage(1);
                        }}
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


  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm">
                  {selectedTenant.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {selectedTenant.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedTenant.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTenant(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Subscription Plan</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.plan}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Status</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.status}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Primary Contact</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.contact}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.registrationDate}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Domain Address</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>{selectedTenant.domain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              {selectedTenant.status === "Active" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Suspended");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                >
                  Suspend Tenant
                </button>
              )}
              {selectedTenant.status === "Suspended" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Active");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs cursor-pointer"
                >
                  Reactivate Tenant
                </button>
              )}
              {selectedTenant.status === "Pending" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Active");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-2xs cursor-pointer"
                >
                  Approve Registration
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Platform Infrastructure Online
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Welcome to Super Admin Workspace
          </h2>
          <p className="text-sm text-blue-100 max-w-2xl">
            Monitor multi-tenant infrastructure, evaluate pending tenant
            onboarding requests, and audit real-time system metrics across all
            clusters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/super-admin/tenants"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 text-sm font-semibold hover:bg-blue-50 transition-all shadow-sm"
          >
            <span>Review Pending Approvals</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              {approvals.length}
            </span>
          </Link>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {approvals.length} Tenant Registration Approvals Pending
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-bold">
                Action Required
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              New business accounts are waiting for identity verification and
              domain provisioning.
            </p>
          </div>
        </div>
        <Link
          to="/super-admin/tenants"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors shrink-0 shadow-2xs"
        >
          <span>View Pending Requests</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <PlatformStats stats={stats} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational metrics, user appointment volume, and tenant activity
            telemetry
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <ThemedSelect
            icon={Calendar}
            value={dateRange}
            onChange={(val) => setDateRange(val)}
            options={DATE_RANGE_OPTIONS}
          />
          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all active:scale-98 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Tenant Growth
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Monthly registration trend
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                <TrendingUp className="w-3 h-3" />
                +18.2%
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                128
              </span>
              <span className="text-xs text-slate-400 font-medium">
                active organizations
              </span>
            </div>
          </div>

          <div className="relative w-full h-[140px] mt-2">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 388 140"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="tenantGrowthGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line
                x1="20"
                y1="25"
                x2="368"
                y2="25"
                stroke="#f1f5f9"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1="20"
                y1="65"
                x2="368"
                y2="65"
                stroke="#f1f5f9"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1="20"
                y1="105"
                x2="368"
                y2="105"
                stroke="#f1f5f9"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              <path d={areaPath} fill="url(#tenantGrowthGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {growthPoints.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={activeGrowthPoint?.month === pt.month ? 5 : 3.5}
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setActiveGrowthPoint(pt)}
                    onMouseLeave={() => setActiveGrowthPoint(null)}
                  />
                </g>
              ))}
            </svg>

            {activeGrowthPoint && (
              <div
                className="absolute -top-3 z-10 px-2 py-1 rounded bg-slate-900 text-white text-[10px] font-semibold shadow-md pointer-events-none transform -translate-x-1/2"
                style={{ left: `${(activeGrowthPoint.x / 388) * 100}%` }}
              >
                {activeGrowthPoint.month}: {activeGrowthPoint.value} tenants
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
            {growthPoints.map((pt) => (
              <span key={pt.month}>{pt.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Appointment Activity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Appointment volume over time
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/50">
                +24.6%
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                24,850
              </span>
              <span className="text-xs text-slate-400 font-medium">
                bookings logged
              </span>
            </div>
          </div>

          <div className="relative w-full h-[140px] flex items-end justify-between gap-2.5 px-2 mt-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
            </div>

            {appointmentBars.map((bar) => {
              const isActive = activeBar?.month === bar.month;
              return (
                <div
                  key={bar.month}
                  className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                  onMouseEnter={() => setActiveBar(bar)}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  {isActive && (
                    <div className="absolute -top-7 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
                      {bar.volume}
                    </div>
                  )}
                  <div
                    style={{ height: `${bar.heightPercent}%` }}
                    className={`w-full max-w-[32px] rounded-t-md transition-all duration-200 ${
                      isActive
                        ? "bg-blue-600 shadow-xs"
                        : "bg-blue-500/80 group-hover:bg-blue-600"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium px-2">
            {appointmentBars.map((bar) => (
              <span key={bar.month}>{bar.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Platform Usage
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Engagement & module adoption
                </p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/50">
                Optimal
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                88.4%
              </span>
              <span className="text-xs text-slate-400 font-medium">
                overall engagement
              </span>
            </div>
          </div>

          <div className="space-y-3.5 my-auto">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Scheduling</span>
                <span className="font-bold text-blue-600">94%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-blue-600 h-2 rounded-full w-[94%]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Team Management
                </span>
                <span className="font-bold text-indigo-600">78%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-indigo-600 h-2 rounded-full w-[78%]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Integrations
                </span>
                <span className="font-bold text-emerald-600">62%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-500 h-2 rounded-full w-[62%]" />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Active tenant telemetry</span>
            <span className="font-semibold text-slate-600">3 Core Modules</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-20">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Tenant Management
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directory of registered organizations, plan tiers, and
                  lifecycle controls
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by name or tenant ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 w-52 sm:w-56"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <ThemedSelect
                    value={statusFilter}
                    onChange={(val) => {
                      setStatusFilter(val);
                      setCurrentPage(1);
                    }}
                    options={STATUS_FILTER_OPTIONS}
                  />

                  <ThemedSelect
                    value={planFilter}
                    onChange={(val) => {
                      setPlanFilter(val);
                      setCurrentPage(1);
                    }}
                    options={PLAN_FILTER_OPTIONS}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Business Name</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Tenant ID
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Registration Date
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Subscription Plan
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedTenants.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-5 py-8 text-center text-slate-400"
                      >
                        No tenants matched the search and filter criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedTenants.map((tenant) => (
                      <tr
                        key={tenant.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {tenant.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 whitespace-nowrap">
                                {tenant.name}
                              </div>
                              <div className="text-[11px] text-slate-400 whitespace-nowrap">
                                {tenant.domain}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                            {tenant.id}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center text-slate-500 font-medium whitespace-nowrap">
                          {tenant.registrationDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              tenant.plan === "Enterprise"
                                ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                                : tenant.plan === "Pro"
                                  ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                  : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            {tenant.plan}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              tenant.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : tenant.status === "Pending"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : "bg-rose-50 text-rose-700 border border-rose-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tenant.status === "Active"
                                  ? "bg-emerald-500"
                                  : tenant.status === "Pending"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                              }`}
                            />
                            {tenant.status}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            <button
                              onClick={() => setSelectedTenant(tenant)}
                              className="px-2 py-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors font-medium text-xs flex items-center gap-1 cursor-pointer"
                              title="View Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            {tenant.status === "Active" && (
                              <>
                                <Link
                                  to={`/super-admin/tenants`}
                                  className="px-2 py-1 rounded-lg text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors font-semibold text-xs"
                                >
                                  Manage
                                </Link>
                                <button
                                  onClick={() =>
                                    handleUpdateTenantStatus(
                                      tenant.id,
                                      "Suspended",
                                    )
                                  }
                                  className="px-2 py-1 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors font-medium text-xs cursor-pointer"
                                  title="Suspend Tenant"
                                >
                                  Suspend
                                </button>
                              </>
                            )}

                            {tenant.status === "Pending" && (
                              <button
                                onClick={() =>
                                  handleUpdateTenantStatus(tenant.id, "Active")
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-semibold text-xs shadow-2xs cursor-pointer"
                              >
                                Approve
                              </button>
                            )}

                            {tenant.status === "Suspended" && (
                              <button
                                onClick={() =>
                                  handleUpdateTenantStatus(tenant.id, "Active")
                                }
                                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-semibold text-xs shadow-2xs flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reactivate</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing{" "}
              <strong className="text-slate-700">
                {filteredTenants.length > 0
                  ? (currentPage - 1) * itemsPerPage + 1
                  : 0}
              </strong>{" "}
              to{" "}
              <strong className="text-slate-700">
                {Math.min(currentPage * itemsPerPage, filteredTenants.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-slate-700">
                {filteredTenants.length}
              </strong>{" "}
              tenants
            </div>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm">
                  Pending Approvals
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  {approvals.length}
                </span>
              </div>
              <Link
                to="/super-admin/tenants"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Review All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {approvals.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  All tenant onboarding requests have been reviewed.
                </div>
              ) : (
                approvals.map((req) => (
                  <div key={req.id} className="py-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-xs">
                          {req.businessName}
                        </h4>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {req.id}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {req.submittedAt}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 font-medium">
                        {req.plan}
                      </span>
                      {req.emailVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold text-[10px] border border-emerald-200/60">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Email Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold text-[10px] border border-amber-200/60">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Unverified
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-50 p-2 rounded-lg">
                      <span className="text-slate-600">{req.contactName}</span>
                      <span className="text-slate-400 truncate max-w-[140px]">
                        {req.email}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleApproveRequest(req)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleRejectRequest(req)}
                        className="py-1.5 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/tenants"
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/70 hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-all"
            >
              <span>Review All Requests</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Subscription Overview
                </h3>
                <p className="text-xs text-slate-400">
                  Tiers, renewals, and billing health
                </p>
              </div>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              128 Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center py-4">
            <div className="sm:col-span-5 flex justify-center">
              <div className="relative w-36 h-36">
                <svg
                  className="w-full h-full -rotate-90 origin-center"
                  viewBox="0 0 140 140"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r="48"
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="14"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="48"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="14"
                    strokeDasharray="150.80 301.59"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="48"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="14"
                    strokeDasharray="89.54 301.59"
                    strokeDashoffset="-150.80"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="48"
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="14"
                    strokeDasharray="61.25 301.59"
                    strokeDashoffset="-240.34"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold tracking-tight text-slate-900">
                    128
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Active Plans
                  </span>
                </div>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              {subscriptionPlans.map((plan) => (
                <div
                  key={plan.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${plan.bgClass}`}
                    />
                    <span className="font-semibold text-slate-800">
                      {plan.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {plan.count}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      ({plan.percent}%)
                    </span>
                  </div>
                </div>
              ))}

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block">
                    Upcoming Renewals
                  </span>
                  <strong className="text-slate-800 font-semibold">
                    14 Accounts ($12.4k)
                  </strong>
                </div>
                <div className="p-2 rounded-xl bg-amber-50/80 border border-amber-100">
                  <span className="text-amber-800 block">Pending Reviews</span>
                  <strong className="text-amber-900 font-semibold">
                    2 Flagged Manual
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Link
            to="/super-admin/subscriptions"
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            View Renewals
          </Link>
          <Link
            to="/super-admin/subscriptions"
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            Manage Plans
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Recent Activity & Audit Logs
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Immutable record of administrative operations and events
                  </p>
                </div>
              </div>
              <Link
                to="/super-admin/audit-logs"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All Logs</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Administrative Action</th>
                    <th className="px-5 py-3.5">Affected Account</th>
                    <th className="px-5 py-3.5">Performed By</th>
                    <th className="px-5 py-3.5 text-right">Timestamp (UTC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogsData.slice(0, 6).map((log) => (
                    <tr
                      key={log.activityId}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {log.status === "Success" && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          {log.status === "Warning" && (
                            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          )}
                          {log.status === "Failed" && (
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                          <span className="font-semibold text-slate-800">
                            {log.actionPerformed}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">
                        {log.affectedEntity}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800 font-medium">
                          {log.userName}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {log.userRole}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-[11px] text-slate-500">
                        {log.dateTime}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing latest 6 administrative events</span>
            <Link
              to="/super-admin/audit-logs"
              className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Audit Log Explorer</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Platform Settings
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Global configuration & security controls
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 my-2">
              {platformSettingsOptions.map((opt) => {
                const IconComponent = opt.icon;
                return (
                  <Link
                    key={opt.title}
                    to={opt.path}
                    className="py-3.5 flex items-center justify-between group hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2.5 rounded-xl ${opt.iconBg} shrink-0 mt-0.5 group-hover:scale-105 transition-transform`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-xs group-hover:text-blue-600 transition-colors">
                          {opt.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {opt.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/settings"
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/70 hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-all"
            >
              <span>Open All Settings</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
