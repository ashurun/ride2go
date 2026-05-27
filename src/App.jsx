import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import SearchResults from './pages/SearchResults'
import RideDetail from './pages/RideDetail'
import Booking from './pages/Booking'
import PublishRide from './pages/PublishRide'
import MyRides from './pages/MyRides'
import Tracking from './pages/Tracking'
import TripComplete from './pages/TripComplete'

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/ride/:id" element={<RideDetail />} />
        <Route path="/booking/:id" element={<Booking />} />
        <Route path="/publish" element={<PublishRide />} />
        <Route path="/my-rides" element={<MyRides />} />
        <Route path="/tracking/:id" element={<Tracking />} />
        <Route path="/trip-complete/:id" element={<TripComplete />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
