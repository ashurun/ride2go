import { useState } from 'react'
import { mockVerifications } from '../mockData'
import type { VerificationRequest } from '../types'
import clsx from 'clsx'

type ReqStatus = 'pending' | 'approved' | 'rejected'

function StatusBadge({ status }: { status: ReqStatus }) {
  const c: Record<ReqStatus, string> = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-600' }
  return <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${c[status]}`}>{status}</span>
}

function ReviewModal({ item, onClose, onDecision }: { item: VerificationRequest; onClose: () => void; onDecision: (id: string, status: 'approved' | 'rejected', reason?: string) => void }) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-indigo-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-black">{item.userName[0]}</div>
            <div>
              <h2 className="text-xl font-black">{item.userName}</h2>
              <p className="text-indigo-200 text-sm">{item.type === 'aadhaar' ? '🪪 Aadhaar Card' : '🚗 Driving License'} Verification</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Document Details</h3>
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Document Number</span>
                <span className="font-bold text-gray-900 font-mono">{item.documentNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Document Name</span>
                <span className="font-semibold text-gray-900">{item.documentName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Submitted</span>
                <span className="text-gray-600">{new Date(item.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🖼️</span>
              <p className="text-sm font-semibold text-indigo-700">Document Image</p>
            </div>
            <div className="h-32 bg-indigo-100 rounded-lg flex items-center justify-center">
              <p className="text-indigo-400 text-sm">Image preview — connect to backend</p>
            </div>
          </div>

          {item.status === 'pending' && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Rejection Reason (optional)</label>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Enter reason if rejecting…"
                rows={2}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}

          {item.status === 'pending' ? (
            <div className="flex gap-3">
              <button onClick={() => { onDecision(item.id, 'approved'); onClose() }} className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors">✓ Approve</button>
              <button onClick={() => { onDecision(item.id, 'rejected', reason); onClose() }} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors">✕ Reject</button>
            </div>
          ) : (
            <div className="text-center py-2">
              <StatusBadge status={item.status} />
              {item.rejectionReason && <p className="text-sm text-gray-500 mt-2">Reason: {item.rejectionReason}</p>}
            </div>
          )}

          <button onClick={onClose} className="w-full py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function Verifications() {
  const [items, setItems] = useState(mockVerifications)
  const [filterStatus, setFilterStatus] = useState<ReqStatus | 'all'>('all')
  const [filterType, setFilterType] = useState<'all' | 'aadhaar' | 'driving_license'>('all')
  const [selected, setSelected] = useState<VerificationRequest | null>(null)

  const filtered = items.filter(v => {
    const matchStatus = filterStatus === 'all' || v.status === filterStatus
    const matchType = filterType === 'all' || v.type === filterType
    return matchStatus && matchType
  })

  const handleDecision = (id: string, status: 'approved' | 'rejected', reason?: string) => {
    setItems(prev => prev.map(v => v.id === id ? { ...v, status, rejectionReason: reason } : v))
  }

  const pendingCount = items.filter(v => v.status === 'pending').length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Verifications</h1>
          <p className="text-gray-500 text-sm">{pendingCount} pending review</p>
        </div>
        {pendingCount > 0 && (
          <span className="bg-orange-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">{pendingCount} pending</span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={clsx('px-4 py-2 rounded-xl text-sm font-bold capitalize transition-colors', filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-indigo-300')}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {(['all', 'aadhaar', 'driving_license'] as const).map(val => (
            <button key={val} onClick={() => setFilterType(val)} className={clsx('px-4 py-2 rounded-xl text-sm font-bold transition-colors', filterType === val ? 'bg-purple-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-purple-300')}>
              {val === 'all' ? 'All Types' : val === 'aadhaar' ? '🪪 Aadhaar' : '🚗 DL'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map(item => (
          <div key={item.id} className={clsx('bg-white rounded-2xl p-5 shadow-sm border transition-all', item.status === 'pending' ? 'border-orange-200 bg-orange-50/30' : 'border-gray-100')}>
            <div className="flex items-center gap-4">
              <div className={clsx('w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg', item.status === 'pending' ? 'bg-orange-200 text-orange-700' : item.status === 'approved' ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700')}>
                {item.userName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-gray-900">{item.userName}</p>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-sm text-gray-500">{item.type === 'aadhaar' ? '🪪 Aadhaar' : '🚗 Driving License'} · {item.documentNumber}</p>
                <p className="text-xs text-gray-400 mt-0.5">{new Date(item.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <button onClick={() => setSelected(item)} className={clsx('px-4 py-2 text-sm font-bold rounded-xl transition-colors', item.status === 'pending' ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
                {item.status === 'pending' ? 'Review →' : 'View'}
              </button>
            </div>
            {item.rejectionReason && (
              <div className="mt-3 pl-16">
                <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-1.5">Rejection reason: {item.rejectionReason}</p>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">🛡️</p>
            <p className="font-semibold">No verification requests</p>
          </div>
        )}
      </div>

      {selected && <ReviewModal item={selected} onClose={() => setSelected(null)} onDecision={handleDecision} />}
    </div>
  )
}
