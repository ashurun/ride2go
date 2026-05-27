import { ReactNode } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Car, User } from 'lucide-react'
import { cn } from '@/utils/cn'

interface AppLayoutProps {
  children: ReactNode
  hideNav?: boolean
}

const navigationItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/my-rides', label: 'My Rides', icon: Car },
  { path: '/profile', label: 'Profile', icon: User },
]

export function AppLayout({ children, hideNav = false }: AppLayoutProps): JSX.Element {
  const location = useLocation()
  const isActive = (path: string): boolean => location.pathname === path

  return (
    <div className="flex flex-col h-screen bg-neutral-50">
      <main className={cn('flex-1 overflow-y-auto', !hideNav && 'pb-24')}>
        {children}
      </main>

      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 shadow-lg">
          <div className="flex items-center justify-around h-20 max-w-lg mx-auto px-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.path)

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex flex-col items-center justify-center w-16 h-16 rounded-xl transition-all duration-200 relative',
                    active ? 'text-primary-600' : 'text-neutral-400 hover:text-neutral-600'
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-primary-50 rounded-xl -z-10"
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    />
                  )}
                  <Icon className={cn('w-5 h-5 transition-all duration-200', active && 'scale-110')} />
                  <span className="text-xs font-medium mt-0.5">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}
