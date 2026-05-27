import { motion } from 'framer-motion'
import { User, LogOut, Settings, CreditCard, Shield } from 'lucide-react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { pageTransition, staggerContainer, staggerItem } from '@/animations/variants'
import { useAuth } from '@/hooks/useAuth'
import { formatRating } from '@/utils/formatters'

/**
 * Profile page - User profile and settings
 */
export function ProfilePage(): JSX.Element {
  const { user, logout } = useAuth()

  const menuItems = [
    { id: 1, label: 'Edit Profile', icon: User, action: () => {} },
    { id: 2, label: 'Payment Methods', icon: CreditCard, action: () => {} },
    { id: 3, label: 'Safety Settings', icon: Shield, action: () => {} },
    { id: 4, label: 'Settings', icon: Settings, action: () => {} },
  ]

  return (
    <AppLayout>
      <motion.div
        className="max-w-2xl mx-auto"
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {/* Header Profile Section */}
        <motion.div
          className="bg-gradient-to-br from-primary-600 to-primary-700 text-white px-6 py-12 rounded-b-3xl"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <motion.div className="flex items-center gap-4 mb-6" variants={staggerItem}>
            {user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt={user.firstName}
                className="w-16 h-16 rounded-full object-cover border-4 border-white/30"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
            )}

            <div>
              <h1 className="text-2xl font-bold">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-primary-100">{user?.email}</p>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div className="grid grid-cols-3 gap-4" variants={staggerContainer}>
            <motion.div variants={staggerItem} className="text-center">
              <p className="text-2xl font-bold">{user?.totalRides || 0}</p>
              <p className="text-sm text-primary-100">Rides</p>
            </motion.div>

            <motion.div variants={staggerItem} className="text-center">
              <p className="text-2xl font-bold">{formatRating(user?.rating || 5)}</p>
              <p className="text-sm text-primary-100">Rating</p>
            </motion.div>

            <motion.div variants={staggerItem} className="text-center">
              <p className="text-2xl font-bold">18</p>
              <p className="text-sm text-primary-100">Saved</p>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Menu Items */}
        <motion.div
          className="px-6 py-8 space-y-3"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <motion.div key={item.id} variants={staggerItem}>
                <Card
                  className="flex items-center justify-between p-4 cursor-pointer"
                  hoverable
                  onClick={item.action}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary-600" />
                    </div>
                    <span className="font-medium text-neutral-900">{item.label}</span>
                  </div>

                  <svg
                    className="w-5 h-5 text-neutral-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Logout Button */}
        <motion.div className="px-6 pb-20" variants={staggerItem}>
          <Button
            variant="danger"
            size="lg"
            fullWidth
            icon={<LogOut className="w-5 h-5" />}
            onClick={logout}
          >
            Logout
          </Button>
        </motion.div>
      </motion.div>
    </AppLayout>
  )
}
