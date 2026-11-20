import { memo } from 'react'

function StaffRoster({ staffMembers = [] }) {
  if (!staffMembers.length) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        No staff members assigned.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {staffMembers.map((member, idx) => (
        <div key={member.id || idx} className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-700 flex items-center justify-center font-bold">
              {member.name ? member.name[0] : 'S'}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{member.name}</p>
              <p className="text-xs text-slate-500">{member.role || 'Staff Member'}</p>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            Specialty: {member.specialty || 'General'}
          </div>
        </div>
      ))}
    </div>
  )
}

export default memo(StaffRoster)
