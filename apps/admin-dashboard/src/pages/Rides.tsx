import { useState } from 'react'
import { mockRides } from '../mockData'
import type { Ride, RideStatus } from '../types'
import clsx from 'clsx'

function StatusBadge({ status }: { status: RideStatus }) {
  const map: Record<RideStatus, string> = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-600',
    scheduled: 'bg-purple-100 text-purple-700',
  }
  return <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${map[status]}`}>{status}</span>
}

function RideDetailModal({ ride, onClose, onCancel }: { ride: Ride; onClose: () => void; onCancel: (id: string) => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-indigo-600 p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-black">{ride.from} → {ride.to}</h2>
              <p className="text-indigo-200 text-sm mt-1">{new Date(ride.departureTime).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
            </div>
            <StatusBadge status={ride.status} />
          </div>
          <div className="flex gap-6 mt-4">
            <div><p className="text-2xl font-black">₹{ride.pricePerSeat}</p><p className="text-xs text-indigo-200">per seat</p></div>
            <div><p className="text-2xl font-black">{ride.seatsBooked}/{ride.totalSeats}</p><p className="text-xs text-indigo-200">seats booked</p></div>
            <div><p className="text-2xl font-black">₹{ride.pricePerSeat * ride.seatsBooked}</p><p className="text-xs text-indigo-200">revenue</p></div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Ride Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Publisher</span>
                <span className="font-semibold text-gray-900">{ride.publisherName}</span>
              </div>
              <div className="flex justify-between text-sm p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Vehicle</span>
                <span className="font-semibold text-gray-900">{ride.vehicleModel} · {ride.vehicleNumber}</span>
              </div>
              <div className="flex justify-between text-sm p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Ride ID</span>
                <span className="font-mono text-xs text-gray-600">{ride.id}</span>
              </div>
            </div>
          </div>

          {ride.passengers.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Passengers ({ride.passengers.length})</h3>
              <div className="space-y-2">
                {ride.passengers.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm">{p[0]}</div>
                    <span className="text-sm font-semibold text-gray-900">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ride.status !== 'cancelled' && ride.status !== 'completed' && (
            <button onClick={() => { onCancel(ride.id); onClose() }} className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors">Cancel Ride</button>
          )}

          <button onClick={onClose} className="w-full py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function Rides() {
  const [rides, setRides] = useState(mockRides)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<RideStatus | 'all'>('all')
  const [selected, setSelected] = useState<Ride | null>(null)

  const filtered = rides.filter(r => {
    const q = search.toLowerCase()
    const matchSearch = !q || `${r.from} ${r.to} ${r.publisherName}`.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleCancel = (id: string) => {
    setRides(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' as RideStatus } : r))
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Rides</h1>
        <p className="text-gray-500 text-sm">{rides.length} total rides</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by route or publisher…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
        />
        <div className="flex gap-2 flex-wrap">
          {(['all', 'active', 'scheduled', 'completed', 'cancelled'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={clsx('px-4 py-2 rounded-xl text-sm font-bold capitalize transition-colors', filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-indigo-300')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Route', 'Publisher', 'Departure', 'Seats', 'Price', 'Status', ''].map(h => (
                <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wide px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(ride => (
              <tr key={ride.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-semibold text-sm text-gray-900">{ride.from}</p>
                  <p className="text-xs text-gray-400">→ {ride.to}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs">{ride.publisherName[0]}</div>
                    <span className="text-sm text-gray-700">{ride.publisherName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(ride.departureTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-gray-900">{ride.seatsBooked}</span>
                    <span className="text-xs text-gray-400">/{ride.totalSeats}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-bold text-gray-900">₹{ride.pricePerSeat}</td>
                <td className="px-4 py-3"><StatusBadge status={ride.status} /></td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelected(ride)} className="text-xs font-bold text-indigo-600 hover:underline">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-2">🚗</p>
            <p className="font-semibold">No rides found</p>
          </div>
        )}
      </div>

      {selected && <RideDetailModal ride={selected} onClose={() => setSelected(null)} onCancel={handleCancel} />}
    </div>
  )
}
