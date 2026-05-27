import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { mockChartData, mockStats } from '../mockData'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444']

const revenueData = mockChartData.map(d => ({ ...d, revenue: d.rides * 350 }))

const cityData = [
  { city: 'Mumbai', rides: 142 },
  { city: 'Delhi', rides: 118 },
  { city: 'Bangalore', rides: 95 },
  { city: 'Pune', rides: 67 },
  { city: 'Hyderabad', rides: 54 },
]

const statusData = [
  { name: 'Completed', value: 68 },
  { name: 'Active', value: 18 },
  { name: 'Scheduled', value: 9 },
  { name: 'Cancelled', value: 5 },
]

function MetricCard({ label, value, change, color }: { label: string; value: string; change: string; color: string }) {
  const isPositive = change.startsWith('+')
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-3xl font-black text-gray-900 mt-1">{value}</p>
      <div className={`flex items-center gap-1 mt-2 text-xs font-bold ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
        <span>{change}</span>
        <span className="text-gray-400 font-normal">vs last week</span>
      </div>
      <div className={`h-1 rounded-full mt-3 ${color}`} />
    </div>
  )
}

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm">Platform performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Revenue" value={`₹${(mockStats.totalRevenue / 100000).toFixed(1)}L`} change="+12.4%" color="bg-indigo-500" />
        <MetricCard label="Total Rides" value={mockStats.totalRides.toLocaleString('en-IN')} change="+8.1%" color="bg-green-500" />
        <MetricCard label="Active Users" value={(mockStats.totalUsers * 0.72).toFixed(0)} change="+5.3%" color="bg-purple-500" />
        <MetricCard label="Avg Rating" value="4.6 ⭐" change="+0.2%" color="bg-yellow-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Revenue Trend (Last 7 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Ride Status Split</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {statusData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-xs text-gray-600">{d.name} <span className="font-bold">{d.value}%</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Rides by City</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="city" tick={{ fontSize: 12 }} width={80} />
              <Tooltip />
              <Bar dataKey="rides" fill="#4f46e5" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Rides & Users Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="rides" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="users" stroke="#a5b4fc" strokeWidth={2} dot={{ r: 4 }} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-indigo-600" /><span className="text-xs text-gray-500">Rides</span></div>
            <div className="flex items-center gap-2"><div className="w-4 border-t-2 border-dashed border-indigo-300" /><span className="text-xs text-gray-500">New Users</span></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-900 mb-4">Key Metrics Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Avg Seats/Ride', value: '2.4', icon: '💺' },
            { label: 'Cancellation Rate', value: '5.2%', icon: '❌' },
            { label: 'Verified Users', value: '68%', icon: '✅' },
            { label: 'Repeat Users', value: '74%', icon: '🔄' },
          ].map(m => (
            <div key={m.label} className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl mb-1">{m.icon}</p>
              <p className="text-2xl font-black text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500 mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
