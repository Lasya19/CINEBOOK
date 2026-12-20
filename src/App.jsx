import { Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { MovieProvider } from './context/MovieContext'
import { TheatreProvider } from './context/TheatreContext'
import { ScreeningProvider } from './context/ScreeningContext'

import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Movies from './pages/Movies'
import MovieDetails from './pages/MovieDetails'
import Showtimes from './pages/Showtimes'
import SeatSelection from './pages/SeatSelection'
import TicketConfirmation from './pages/TicketConfirmation'
import Login from './pages/Login'
import Register from './pages/Register'
import MyBookings from './pages/MyBookings'

import AdminLogin from './admin/AdminLogin'
import AdminDashboard from './admin/AdminDashboard'

import './App.css'
import './Booking.css'
import './Seats.css'
import './Ticket.css'
import './Auth.css'
import './MyBookings.css'
import './Admin.css'

function App() {
    return (
        <AuthProvider>
            <MovieProvider>
                <TheatreProvider>
                    <ScreeningProvider>
                        <div className="app">
                            <Navbar />

                            <Routes>
                                <Route
                                    path="/"
                                    element={<Home />}
                                />

                                <Route
                                    path="/movies"
                                    element={<Movies />}
                                />

                                <Route
                                    path="/movie/:id"
                                    element={<MovieDetails />}
                                />

                                <Route
                                    path="/showtimes/:id"
                                    element={<Showtimes />}
                                />

                                <Route
                                    path="/seats"
                                    element={
                                        <ProtectedRoute>
                                            <SeatSelection />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/ticket/:bookingId"
                                    element={
                                        <ProtectedRoute>
                                            <TicketConfirmation />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/login"
                                    element={<Login />}
                                />

                                <Route
                                    path="/register"
                                    element={<Register />}
                                />

                                <Route
                                    path="/my-bookings"
                                    element={
                                        <ProtectedRoute>
                                            <MyBookings />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/admin-login"
                                    element={<AdminLogin />}
                                />

                                <Route
                                    path="/admin"
                                    element={
                                        <AdminRoute>
                                            <AdminDashboard />
                                        </AdminRoute>
                                    }
                                />
                            </Routes>

                            <Footer />
                        </div>
                    </ScreeningProvider>
                </TheatreProvider>
            </MovieProvider>
        </AuthProvider>
    )
}

export default App