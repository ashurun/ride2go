import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import { HomePage } from '@/pages/Home'
import { LoginPage } from '@/pages/Login'
import { ProfilePage } from '@/pages/Profile'
import { PublishRidePage } from '@/pages/PublishRide'
import { RideDetailPage } from '@/pages/RideDetail'
import { RideLivePage } from '@/pages/RideLive'
import { MyRidesPage } from '@/pages/MyRides'
import { ToastContainer } from '@/components/ui/Toast'
import { authStore } from '@/stores/authStore'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

function ProtectedRoute({ children }: { children: JSX.Element }): JSX.Element {
  const { isAuthenticated } = authStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

function App(): JSX.Element {
  const { isAuthenticated } = authStore()

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />

            <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/publish" element={<ProtectedRoute><PublishRidePage /></ProtectedRoute>} />
            <Route path="/rides/:id" element={<ProtectedRoute><RideDetailPage /></ProtectedRoute>} />
            <Route path="/rides/:id/live" element={<ProtectedRoute><RideLivePage /></ProtectedRoute>} />
            <Route path="/my-rides" element={<ProtectedRoute><MyRidesPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
        <ToastContainer />
      </Router>
    </QueryClientProvider>
  )
}

export default App
