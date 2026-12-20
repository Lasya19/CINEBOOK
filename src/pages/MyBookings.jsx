import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    FaTicketAlt,
    FaCalendarAlt,
    FaClock,
    FaMapMarkerAlt,
    FaCouch
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import {
    getUserBookings,
    cancelBooking
} from '../utils/bookingStorage'

function MyBookings() {
    const { user } = useAuth()

    const [bookings, setBookings] = useState(
        () => getUserBookings(user.id)
    )

    const [filter, setFilter] = useState("All")
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const filteredBookings = bookings.filter(
        booking =>
            filter === "All" ||
            booking.status === filter
    )

    const confirmedCount = bookings.filter(
        booking => booking.status === "Confirmed"
    ).length

    const cancelledCount = bookings.filter(
        booking => booking.status === "Cancelled"
    ).length

    function handleCancellation(bookingId) {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        )

        if (!confirmed) {
            return
        }

        setError("")
        setMessage("")

        try {
            const success = cancelBooking(
                bookingId,
                user.id
            )

            if (success) {
                setBookings(getUserBookings(user.id))
                setMessage("Booking cancelled successfully.")
            } else {
                setError("Unable to cancel this booking.")
            }
        } catch {
            setError("Cancellation failed. Please try again.")
        }
    }

    return (
        <main className="my-bookings-page">
            <h1>My Bookings</h1>

            <p>
                Hello, {user.name}! Manage your movie tickets here.
            </p>

            <div className="booking-stats">
                <div className="booking-stat">
                    <h2>{bookings.length}</h2>
                    <p>Total Bookings</p>
                </div>

                <div className="booking-stat">
                    <h2>{confirmedCount}</h2>
                    <p>Confirmed</p>
                </div>

                <div className="booking-stat">
                    <h2>{cancelledCount}</h2>
                    <p>Cancelled</p>
                </div>
            </div>

            <div className="booking-filters">
                {["All", "Confirmed", "Cancelled"].map(status => (
                    <button
                        key={status}
                        className={
                            filter === status
                                ? "booking-filter active-filter"
                                : "booking-filter"
                        }
                        onClick={() => setFilter(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {message && (
                <div className="auth-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            {filteredBookings.length === 0 ? (
                <div className="empty-bookings">
                    <FaTicketAlt />

                    <h3>No bookings found</h3>

                    <p>
                        Your movie bookings will appear here.
                    </p>

                    <Link
                        to="/movies"
                        className="explore-btn"
                    >
                        Explore Movies
                    </Link>
                </div>
            ) : (
                <div className="user-booking-list">
                    {filteredBookings.map(booking => (
                        <div
                            className="user-booking-card"
                            key={booking.id}
                        >
                            <img
                                src={booking.poster}
                                alt={booking.movieTitle}
                                className="booking-movie-poster"
                            />

                            <div className="user-booking-info">
                                <div className="booking-title-row">
                                    <h3>{booking.movieTitle}</h3>

                                    <span className={
                                        booking.status === "Confirmed"
                                            ? "status-confirmed"
                                            : "status-cancelled"
                                    }>
                                        {booking.status}
                                    </span>
                                </div>

                                <p>
                                    {booking.language} · {booking.format}
                                </p>

                                <p>
                                    <FaMapMarkerAlt />{" "}
                                    {booking.theatreName} · {booking.screen}
                                </p>

                                <p>
                                    <FaCalendarAlt />{" "}
                                    {booking.date}
                                </p>

                                <p>
                                    <FaClock />{" "}
                                    {booking.time}
                                </p>

                                <p>
                                    <FaCouch />{" "}
                                    Seats: {booking.seats.join(", ")}
                                </p>

                                <p>
                                    Tickets: {booking.ticketCount}
                                </p>

                                <h4>₹{booking.totalAmount}</h4>

                                <div className="user-booking-actions">
                                    <Link
                                        to={`/ticket/${booking.id}`}
                                        className="view-ticket-btn"
                                    >
                                        View Ticket
                                    </Link>

                                    {booking.status === "Confirmed" && (
                                        <button
                                            className="cancel-ticket-btn"
                                            onClick={() =>
                                                handleCancellation(booking.id)
                                            }
                                        >
                                            Cancel Booking
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    )
}

export default MyBookings