import { useState, useMemo } from 'react'
import ThemedSelect from '../components/ThemedSelect.jsx'
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  UserCheck,
  Building2,
  Lock,
  CheckCircle2,
  X
} from 'lucide-react'

const INITIAL_PLATFORM_USERS = [
  {
    id: 'USR-1001',
    name: 'Alex Morgan',
    email: 'alex.morgan@globeslot.com',
    role: 'Super Admin',
    tenant: 'Global Platform Operations',
    status: 'Active',
    lastActive: 'Just now',
    mfaEnabled: true,
    joinedDate: 'Jan 15, 2026',
    permissionsCount: 48
  },
  {
    id: 'USR-1002',
    name: 'Sarah Connor',
    email: 'sarah.connor@globeslot.com',
    role: 'Security Admin',
    tenant: 'Global Platform Operations',
    status: 'Active',
    lastActive: '18 mins ago',
    mfaEnabled: true,
    joinedDate: 'Feb 02, 2026',
    permissionsCount: 36
  },
  {
    id: 'USR-1003',
    name: 'Dr. Evelyn Reed',
    email: 'evelyn@wellnesshealth.com',
    role: 'Tenant Admin',
    tenant: 'Wellness Health Clinic',
    status: 'Active',
    lastActive: '1 hour ago',
    mfaEnabled: true,
    joinedDate: 'Mar 10, 2026',
    permissionsCount: 28
  },
  {
    id: 'USR-1004',
    name: 'Marcus Vance',
    email: 'marcus@studionorth.design',
    role: 'Tenant Admin',
    tenant: 'Studio North',
    status: 'Active',
    lastActive: '3 hours ago',
    mfaEnabled: false,
    joinedDate: 'Mar 14, 2026',
    permissionsCount: 28
  },
  {
    id: 'USR-1005',
    name: 'Dr. Clara Thorne',
    email: 'clara@horizondental.org',
    role: 'Tenant Admin',
    tenant: 'Horizon Dental Specialists',
    status: 'Pending',
    lastActive: 'Never',
    mfaEnabled: false,
    joinedDate: 'Apr 01, 2026',
    permissionsCount: 28
  },
  {
    id: 'USR-1006',
    name: 'Julian Drake',
    email: 'julian@atlasconsulting.io',
    role: 'Tenant Admin',
    tenant: 'Atlas Consulting Group',
    status: 'Suspended',
    lastActive: '2 days ago',
    mfaEnabled: true,
    joinedDate: 'Feb 19, 2026',
    permissionsCount: 28
  },
  {
    id: 'USR-1007',
    name: 'Sophie Martin',
    email: 'sophie.m@wellnesshealth.com',
    role: 'Staff',
    tenant: 'Wellness Health Clinic',
    status: 'Active',
    lastActive: '45 mins ago',
    mfaEnabled: true,
    joinedDate: 'Apr 04, 2026',
    permissionsCount: 14
  },
  {
    id: 'USR-1008',
    name: 'David Kim',
    email: 'david.k@studionorth.design',
    role: 'Staff',
    tenant: 'Studio North',
    status: 'Active',
    lastActive: '5 hours ago',
    mfaEnabled: false,
    joinedDate: 'Apr 12, 2026',
    permissionsCount: 14
  }
]

const ROLE_OPTIONS = ['ALL', 'Super Admin', 'Security Admin', 'Tenant Admin', 'Staff']
const STATUS_OPTIONS = ['ALL', 'Active', 'Pending', 'Suspended']

const THEMED_ROLE_OPTIONS = ROLE_OPTIONS.map((r) => ({
  value: r,
  label: r === 'ALL' ? 'All Roles' : r
}))

const THEMED_STATUS_OPTIONS = STATUS_OPTIONS.map((s) => ({
  value: s,
  label: s === 'ALL' ? 'All Statuses' : s
}))

const USER_FORM_ROLE_OPTIONS = [
  { value: 'Super Admin', label: 'Super Admin' },
  { value: 'Security Admin', label: 'Security Admin' },
  { value: 'Tenant Admin', label: 'Tenant Admin' },
  { value: 'Staff', label: 'Staff' }
]

export default function PlatformUsersPage() {
  const [users, setUsers] = useState(INITIAL_PLATFORM_USERS)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedUser, setSelectedUser] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    role: 'Staff',
    tenant: 'Global Platform Operations'
  })

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.tenant.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [users, roleFilter, statusFilter, searchQuery])

  const stats = useMemo(() => {
    return {
      total: users.length,
      superAdmins: users.filter((u) => u.role === 'Super Admin' || u.role === 'Security Admin').length,
      tenantAdmins: users.filter((u) => u.role === 'Tenant Admin').length,
      active: users.filter((u) => u.status === 'Active').length
    }
  }, [users])

  const handleCreateUser = (e) => {
    e.preventDefault()
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return

    const created = {
      id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newUserForm.name,
      email: newUserForm.email,
      role: newUserForm.role,
      tenant: newUserForm.tenant,
      status: 'Active',
      lastActive: 'Just now',
      mfaEnabled: false,
      joinedDate: 'May 02, 2026',
      permissionsCount: newUserForm.role === 'Super Admin' ? 48 : newUserForm.role === 'Tenant Admin' ? 28 : 14
    }

    setUsers([created, ...users])
    setIsAddModalOpen(false)
    setNewUserForm({
      name: '',
      email: '',
      role: 'Staff',
      tenant: 'Global Platform Operations'
    })
    setToastMessage(`User ${created.name} provisioned successfully!`)
    setTimeout(() => setToastMessage(''), 3500)
  }

  const handleDeleteUser = (userId) => {
    setUsers(users.filter((u) => u.id !== userId))
    if (selectedUser?.id === userId) setSelectedUser(null)
    setToastMessage('User identity revoked.')
    setTimeout(() => setToastMessage(''), 3500)
  }

  const handleToggleStatus = (userId) => {
    setUsers(
      users.map((u) => {
        if (u.id !== userId) return u
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active'
        return { ...u, status: nextStatus }
      })
    )
    setToastMessage('User status updated.')
    setTimeout(() => setToastMessage(''), 3500)
  }

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage('')} className="ml-2 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Provision Platform User</h3>
                  <p className="text-xs text-slate-500">Create an authenticated role across tenant scopes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  placeholder="e.g. Jordan Hayes"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="jordan.hayes@example.com"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Platform Role</label>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={newUserForm.role}
                    onChange={(val) => setNewUserForm({ ...newUserForm, role: val })}
                    options={USER_FORM_ROLE_OPTIONS}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Organization</label>
                  <input
                    type="text"
                    value={newUserForm.tenant}
                    onChange={(e) => setNewUserForm({ ...newUserForm, tenant: e.target.value })}
                    placeholder="Tenant organization"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Provision User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm shadow-2xs">
                  {selectedUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedUser.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">{selectedUser.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block text-[11px]">Email Address</span>
                <span className="font-semibold text-slate-800">{selectedUser.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Platform Role</span>
                <span className="font-semibold text-blue-600">{selectedUser.role}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Tenant Organization</span>
                <span className="font-semibold text-slate-800">{selectedUser.tenant}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Account Status</span>
                <span className="font-semibold text-slate-800">{selectedUser.status}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">2-Factor Authentication</span>
                <span className={`font-semibold ${selectedUser.mfaEnabled ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {selectedUser.mfaEnabled ? 'Enforced' : 'Disabled'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Assigned Permissions</span>
                <span className="font-semibold text-slate-800">{selectedUser.permissionsCount} Policies</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedUser.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                  selectedUser.status === 'Active'
                    ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                {selectedUser.status === 'Active' ? 'Suspend User' : 'Activate User'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Revoke Identity
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            User & Role Management
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Manage authenticated platform operators, tenant administrators, security privilege sets, and credential policies.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Total Users</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
            <span className="text-xs text-slate-400 mt-0.5 block">Cross-tenant identities</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Platform Admins</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.superAdmins}</div>
            <span className="text-xs text-blue-600 font-semibold mt-0.5 block">Full root authorization</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Tenant Admins</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.tenantAdmins}</div>
            <span className="text-xs text-slate-400 mt-0.5 block">Clinic managers</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Active Accounts</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.active}</div>
            <span className="text-xs text-emerald-600 font-semibold mt-0.5 block">Healthy security status</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or tenant..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Role:</span>
              <ThemedSelect
                value={roleFilter}
                onChange={setRoleFilter}
                options={THEMED_ROLE_OPTIONS}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Status:</span>
              <ThemedSelect
                value={statusFilter}
                onChange={setStatusFilter}
                options={THEMED_STATUS_OPTIONS}
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Platform Role</th>
                <th className="px-4 py-3">Tenant Organization</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Security &amp; 2FA</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 text-xs">
                    No users matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0">
                          {u.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{u.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                        {u.role}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{u.tenant}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{u.id}</div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : u.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${u.mfaEnabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {u.mfaEnabled ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                        {u.mfaEnabled ? '2FA Active' : 'Password only'}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 text-xs">
                      {u.lastActive}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
