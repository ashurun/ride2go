import { useState } from 'react'
import { mockUsers } from '../mockData'
import type { User, UserStatus, VerificationStatus } from '../types'
import clsx from 'clsx'

function VerBadge({ status }: { status: VerificationStatus }) {
  const c = { verified: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', unverified: 'bg-gray-100 text-gray-500', rejected: 'bg-red-100 text-red-600' }[status]
  const l = { verified: '✓', pending: '⏳', unverified: '○', rejected: '✕' }[status]
  return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c}`}>{l}</span>
}

function StatusBadge({ status }: { status: UserStatus }) {
  const c = { active: 'bg-green-100 text-green-700', suspended: 'bg-yellow-100 text-yellow-700', banned: 'bg-red-100 text-red-600' }[status]
  return <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${c}`}>{status}</span>
}

function UserDetailModal({ user, onClose, onStatusChange }: { user: User; onClose: () => void; onStatusChange: (id: string, s: UserStatus) => void }) {
  const v = user.verification
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-indigo-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-black">{user.firstName[0]}</div>
            <div>
              <h2 className="text-xl font-black">{user.firstName} {user.lastName}</h2>
              <p className="text-indigo-200 text-sm">{user.phone}</p>
              {user.email && <p className="text-indigo-200 text-sm">{user.email}</p>}
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="text-center"><p className="text-2xl font-black">{user.totalRides}</p><p className="text-xs text-indigo-200">Rides</p></div>
            <div className="text-center"><p className="text-2xl font-black">{user.totalPublished}</p><p className="text-xs text-indigo-200">Published</p></div>
            <div className="text-center"><p className="text-2xl font-black">⭐ {user.rating}</p><p className="text-xs text-indigo-200">Rating</p></div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Verification Status</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '📱 Mobile', status: v.mobile },
                { label: '📧 Email', status: v.email },
                { label: '🪪 Aadhaar', status: v.aadhaar, detail: v.aadhaarNumber },
                { label: '🚗 Driving License', status: v.drivingLicense, detail: v.licenseNumber },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{item.label}</p>
                    {item.detail && <p className="text-xs text-gray-400">{item.detail}</p>}
                  </div>
                  <VerBadge status={item.status} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Account Actions</h3>
            <div className="flex gap-2 flex-wrap">
              {user.status !== 'active' && (
                <button onClick={() => { onStatusChange(user.id, 'active'); onClose() }} className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 transition-colors">✓ Activate</button>
              )}
              {user.status !== 'suspended' && (
                <button onClick={() => { onStatusChange(user.id, 'suspended'); onClose() }} className="px-4 py-2 bg-yellow-500 text-white text-sm font-bold rounded-xl hover:bg-yellow-600 transition-colors">⚠ Suspend</button>
              )}
              {user.status !== 'banned' && (
                <button onClick={() => { onStatusChange(user.id, 'banned'); onClose() }} className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition-colors">🚫 Ban</button>
              )}
            </div>
          </div>

          <button onClick={onClose} className="w-full py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function Users() {
  const [users, setUsers] = useState(mockUsers)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<UserStatus | 'all'>('all')
  const [selected, setSelected] = useState<User | null>(null)

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !q || `${u.firstName} ${u.lastName} ${u.phone} ${u.email ?? ''}`.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'all' || u.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleStatusChange = (id: string, status: UserStatus) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Users</h1>
          <p className="text-gray-500 text-sm">{users.length} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name, phone, email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
        />
        <div className="flex gap-2">
          {(['all', 'active', 'suspended', 'banned'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={clsx('px-4 py-2 rounded-xl text-sm font-bold capitalize transition-colors', filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-indigo-300')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['User', 'Phone', 'Rating', 'Rides', 'Verifications', 'Status', 'Joined', ''].map(h => (
                <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wide px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(user => {
              const v = user.verification
              const verCount = [v.mobile, v.email, v.aadhaar, v.drivingLicense].filter(s => s === 'verified').length
              return (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm">{user.firstName[0]}</div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-gray-400">{user.email ?? '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{user.phone}</td>
                  <td className="px-4 py-3 text-sm font-bold text-gray-900">⭐ {user.rating}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{user.totalRides}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <div className={clsx('h-2 rounded-full transition-all', verCount >= 1 ? 'bg-green-400' : 'bg-gray-200')} style={{ width: 16 }} />
                      <div className={clsx('h-2 rounded-full transition-all', verCount >= 2 ? 'bg-green-400' : 'bg-gray-200')} style={{ width: 16 }} />
                      <div className={clsx('h-2 rounded-full transition-all', verCount >= 3 ? 'bg-green-400' : 'bg-gray-200')} style={{ width: 16 }} />
                      <div className={clsx('h-2 rounded-full transition-all', verCount >= 4 ? 'bg-green-400' : 'bg-gray-200')} style={{ width: 16 }} />
                      <span className="text-xs text-gray-400 ml-1">{verCount}/4</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={user.status} /></td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(user.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setSelected(user)} className="text-xs font-bold text-indigo-600 hover:underline">View</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-2">👥</p>
            <p className="font-semibold">No users found</p>
          </div>
        )}
      </div>

      {selected && <UserDetailModal user={selected} onClose={() => setSelected(null)} onStatusChange={handleStatusChange} />}
    </div>
  )
}
