import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { mockStats, mockChartData, mockVerifications, mockReports } from '../mockData'
import { useNavigate } from 'react-router-dom'

function StatCard({ icon, label, value, sub, color, onClick }: { icon: string; label: string; value: string | number; sub?: string; color: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-3xl font-black text-gray-900 mt-1">{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const pending = mockVerifications.filter(v => v.status === 'pending')
  const openReports = mockReports.filter(r => r.status === 'open')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back — here's what's happening today</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Total Users" value={mockStats.totalUsers} sub={`+${mockStats.newUsersToday} today`} color="bg-blue-50" />
        <StatCard icon="🚗" label="Active Rides" value={mockStats.activeRides} sub="Right now" color="bg-green-50" />
        <StatCard icon="✅" label="Rides Today" value={mockStats.ridesCompletedToday} sub="Completed" color="bg-purple-50" />
        <StatCard icon="₹" label="Total Revenue" value={`₹${(mockStats.totalRevenue / 100000).toFixed(1)}L`} sub="All time" color="bg-yellow-50" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="⏳" label="Pending Verifications" value={mockStats.pendingVerifications} color="bg-orange-50" onClick={() => navigate('/verifications')} />
        <StatCard icon="🚨" label="Open Reports" value={mockStats.openReports} color="bg-red-50" onClick={() => navigate('/reports')} />
        <StatCard icon="🗺️" label="Total Rides" value={mockStats.totalRides} color="bg-indigo-50" />
        <StatCard icon="⭐" label="Avg Rating" value="4.6" sub="Platform average" color="bg-pink-50" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Rides & Revenue (Last 7 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockChartData}>
              <defs>
                <linearGradient id="rides" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="rides" stroke="#4f46e5" fill="url(#rides)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">New Users (Last 7 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="users" fill="#a5b4fc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pending actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending verifications */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Pending Verifications</h3>
            <button onClick={() => navigate('/verifications')} className="text-xs font-bold text-indigo-600 hover:underline">View all →</button>
          </div>
          <div className="space-y-3">
            {pending.slice(0, 4).map(v => (
              <div key={v.id} className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl">
                <div className="w-9 h-9 rounded-full bg-orange-200 flex items-center justify-center font-bold text-orange-700 text-sm">
                  {v.userName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900">{v.userName}</p>
                  <p className="text-xs text-gray-500">{v.type === 'aadhaar' ? '🪪 Aadhaar' : '🚗 Driving License'} · {v.documentNumber}</p>
                </div>
                <button onClick={() => navigate('/verifications')} className="text-xs bg-orange-500 text-white px-3 py-1 rounded-lg font-bold hover:bg-orange-600 transition-colors">
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Open reports */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Open Reports</h3>
            <button onClick={() => navigate('/reports')} className="text-xs font-bold text-indigo-600 hover:underline">View all →</button>
          </div>
          <div className="space-y-3">
            {openReports.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-xl">
                <div className="w-9 h-9 rounded-full bg-red-200 flex items-center justify-center font-bold text-red-700 text-sm">
                  {r.reporterName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900">{r.reason}</p>
                  <p className="text-xs text-gray-500">{r.reporterName} → {r.reportedName}</p>
                </div>
                <button onClick={() => navigate('/reports')} className="text-xs bg-red-500 text-white px-3 py-1 rounded-lg font-bold hover:bg-red-600 transition-colors">
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
