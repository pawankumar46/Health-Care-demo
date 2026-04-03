import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SeniorCare from './pages/SeniorCare'
import InHouse from './pages/InHouse'
import Dashboard from './pages/Dashboard'
import MyBookings from './pages/MyBookings'
import MyOrders from './pages/MyOrders'
import Settings from './pages/Settings'
import CustomizeProfile from './pages/CustomizeProfile'
import Payment from './pages/Payment'
import Login from './components/Login'
import NavBar from './components/NavBar'
import LoginModal from './components/LoginModal'
import './App.css'
import BookingDashboard from './components/Dashboard/BookingDashboard'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <NavBar />
        <LoginModal />
        <main className="pb-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/senior-care" element={<SeniorCare />} />
            <Route path="/in-house" element={<InHouse />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/customize-profile" element={<CustomizeProfile />} />
            <Route path="/pay" element={<Payment />} />
            <Route path="/login" element={<Login />} />
            <Route path="/booking" element={<BookingDashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
