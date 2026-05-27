import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAdminStore } from '../stores/adminStore'
import { mockStats } from '../mockData'
import clsx from 'clsx'

const NAV = [
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/users', icon: '👥', label: 'Users' },
  { to: '/rides', icon: '🚗', label: 'Rides' },
  { to: '/verifications', icon: '🛡️', label: 'Verifications', badge: mockStats.pendingVerifications },
  { to: '/reports', icon: '🚨', label: 'Reports', badge: mockStats.openReports },
  { to: '/analytics', icon: '📈', label: 'Analytics' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const { admin, logout } = useAdminStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={clsx('flex flex-col bg-white border-r border-gray-200 transition-all duration-200 shadow-sm', sidebarOpen ? 'w-60' : 'w-16')}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-xl">🚗</span>
          </div>
          {sidebarOpen && <span className="font-black text-gray-900 text-lg">Ride2Go</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {sidebarOpen && (
                <span className="flex-1">{item.label}</span>
              )}
              {sidebarOpen && item.badge ? (
                <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        {/* Admin profile */}
        <div className="border-t border-gray-100 p-3">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-indigo-600">{admin?.name[0]}</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{admin?.name}</p>
                <p className="text-xs text-gray-400 truncate">{admin?.role}</p>
              </div>
            )}
            {sidebarOpen && (
              <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors text-sm" title="Logout">🚪</button>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(v => !v)} className="text-gray-500 hover:text-gray-900 transition-colors">
            <span className="text-xl">{sidebarOpen ? '◀' : '▶'}</span>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-500">System Online</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
