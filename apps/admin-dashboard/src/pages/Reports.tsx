import { useState } from 'react'
import { mockReports } from '../mockData'
import type { Report, ReportStatus } from '../types'
import clsx from 'clsx'

function StatusBadge({ status }: { status: ReportStatus }) {
  const map: Record<ReportStatus, string> = {
    open: 'bg-red-100 text-red-600',
    investigating: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    dismissed: 'bg-gray-100 text-gray-500',
  }
  return <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${map[status]}`}>{status}</span>
}

function ReportModal({ report, onClose, onUpdate }: { report: Report; onClose: () => void; onUpdate: (id: string, status: ReportStatus, resolution?: string) => void }) {
  const [resolution, setResolution] = useState(report.resolution ?? '')
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-red-600 p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-black">{report.reason}</h2>
              <p className="text-red-200 text-sm mt-1">{report.reporterName} reported {report.reportedName}</p>
            </div>
            <StatusBadge status={report.status} />
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Report Details</h3>
            <div className="space-y-2">
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-400 mb-1">Description</p>
                <p className="text-sm text-gray-900">{report.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Reporter</p>
                  <p className="text-sm font-semibold text-gray-900">{report.reporterName}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Reported User</p>
                  <p className="text-sm font-semibold text-gray-900">{report.reportedName}</p>
                </div>
              </div>
              <div className="flex justify-between text-sm p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Submitted</span>
                <span className="text-gray-600">{new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Resolution Notes</label>
            <textarea
              value={resolution}
              onChange={e => setResolution(e.target.value)}
              placeholder="Add resolution notes…"
              rows={2}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Update Status</h3>
            <div className="flex gap-2 flex-wrap">
              {(['open', 'investigating', 'resolved', 'dismissed'] as const).filter(s => s !== report.status).map(s => {
                const colors: Record<string, string> = { open: 'bg-red-600 hover:bg-red-700', investigating: 'bg-yellow-500 hover:bg-yellow-600', resolved: 'bg-green-600 hover:bg-green-700', dismissed: 'bg-gray-500 hover:bg-gray-600' }
                return (
                  <button key={s} onClick={() => { onUpdate(report.id, s, resolution); onClose() }} className={`px-4 py-2 ${colors[s]} text-white text-sm font-bold rounded-xl transition-colors capitalize`}>
                    → {s}
                  </button>
                )
              })}
            </div>
          </div>

          <button onClick={onClose} className="w-full py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function Reports() {
  const [reports, setReports] = useState(mockReports)
  const [filterStatus, setFilterStatus] = useState<ReportStatus | 'all'>('all')
  const [selected, setSelected] = useState<Report | null>(null)

  const filtered = reports.filter(r => filterStatus === 'all' || r.status === filterStatus)

  const handleUpdate = (id: string, status: ReportStatus, resolution?: string) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status, resolution } : r))
  }

  const openCount = reports.filter(r => r.status === 'open').length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Reports</h1>
          <p className="text-gray-500 text-sm">{reports.length} total reports</p>
        </div>
        {openCount > 0 && <span className="bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">{openCount} open</span>}
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['all', 'open', 'investigating', 'resolved', 'dismissed'] as const).map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={clsx('px-4 py-2 rounded-xl text-sm font-bold capitalize transition-colors', filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-indigo-300')}>
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(report => (
          <div key={report.id} className={clsx('bg-white rounded-2xl p-5 shadow-sm border transition-all', report.status === 'open' ? 'border-red-200 bg-red-50/20' : 'border-gray-100')}>
            <div className="flex items-start gap-4">
              <div className={clsx('w-11 h-11 rounded-full flex items-center justify-center font-bold flex-shrink-0', report.status === 'open' ? 'bg-red-200 text-red-700' : 'bg-gray-200 text-gray-600')}>
                {report.reporterName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="font-bold text-gray-900">{report.reason}</p>
                  <StatusBadge status={report.status} />
                </div>
                <p className="text-sm text-gray-600 mb-1">{report.description}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{report.reporterName} → {report.reportedName}</span>
                  <span>·</span>
                  <span>{new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </div>
                {report.resolution && (
                  <p className="text-xs text-green-600 mt-1 bg-green-50 rounded-lg px-2 py-1 inline-block">✓ {report.resolution}</p>
                )}
              </div>
              <button onClick={() => setSelected(report)} className={clsx('px-4 py-2 text-sm font-bold rounded-xl transition-colors flex-shrink-0', report.status === 'open' ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
                {report.status === 'open' ? 'Handle →' : 'View'}
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">🚨</p>
            <p className="font-semibold">No reports found</p>
          </div>
        )}
      </div>

      {selected && <ReportModal report={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />}
    </div>
  )
}
