
import { Link, useParams } from 'react-router-dom'
import {
    FaCheckCircle,
    FaTimesCircle,
    FaFilm,
    FaPrint,
    FaTicketAlt
} from 'react-icons/fa'
import { getBookingById } from '../utils/bookingStorage'
import { useAuth } from '../context/AuthContext'

function TicketConfirmation() {
    const { bookingId } = useParams()
    const { user } = useAuth()

    const booking = getBookingById(bookingId)

    if (!booking || !user || booking.userId !== user.id) {
        return (
            <main className="placeholder-page">
                <h2>Booking not found</h2>

                <p>
                    This booking does not exist or you do not
                    have permission to view it.
                </p>

                <Link to="/my-bookings">
                    Go to My Bookings
                </Link>
            </main>
        )
    }

    const isConfirmed = booking.status === "Confirmed"

    return (
        <main className="ticket-page">
            <div className="booking-success">
                {isConfirmed ? (
                    <FaCheckCircle />
                ) : (
                    <FaTimesCircle
                        style={{ color: "#dc3545" }}
                    />
                )}

                <h1
                    style={{
                        color: isConfirmed
                            ? "#198754"
                            : "#dc3545"
                    }}
                >
                    {isConfirmed
                        ? "Booking Successful!"
                        : "Booking " + booking.status}
                </h1>

                <p>
                    {isConfirmed
                        ? "Your movie tickets are confirmed."
                        : "This booking is no longer active."}
                </p>
            </div>

            <div className="digital-ticket">
                <div className="ticket-header">
                    <h2>
                        <FaFilm /> CineBook
                    </h2>

                    <span>
                        <FaTicketAlt /> E-TICKET
                    </span>
                </div>

                <div className="ticket-movie">
                    <img
                        src={booking.poster}
                        alt={booking.movieTitle}
                        className="ticket-poster"
                    />

                    <div>
                        <h2>{booking.movieTitle}</h2>

                        <p>
                            {booking.language} · {booking.format}
                        </p>

                        <h5>{booking.theatreName}</h5>

                        <p>{booking.theatreLocation}</p>

                        <p>{booking.screen}</p>
                    </div>
                </div>

                <div className="ticket-divider"></div>

                <div className="ticket-details">
                    <div>
                        <span>Booking ID</span>

                        <strong className="booking-id">
                            {booking.id}
                        </strong>
                    </div>

                    <div>
                        <span>Booking Status</span>

                        <strong
                            className={
                                isConfirmed
                                    ? "confirmed-status"
                                    : "cancelled-status"
                            }
                        >
                            {booking.status}
                        </strong>
                    </div>

                    <div>
                        <span>Customer Name</span>

                        <strong>
                            {booking.customerName}
                        </strong>
                    </div>

                    <div>
                        <span>Customer Email</span>

                        <strong style={{ overflowWrap: "anywhere" }}>
                            {booking.customerEmail}
                        </strong>
                    </div>

                    <div>
                        <span>Show Date</span>

                        <strong>
                            {booking.date}
                        </strong>
                    </div>

                    <div>
                        <span>Show Time</span>

                        <strong>
                            {booking.time}
                        </strong>
                    </div>

                    <div>
                        <span>Number of Tickets</span>

                        <strong>
                            {booking.ticketCount}
                        </strong>
                    </div>

                    <div>
                        <span>Seat Numbers</span>

                        <strong>
                            {booking.seats.join(", ")}
                        </strong>
                    </div>
                </div>

                <div className="ticket-divider"></div>

                <div className="ticket-amount">
                    <span>Total Amount</span>

                    <h2>₹{booking.totalAmount}</h2>
                </div>

                <div className="ticket-note">
                    <p>
                        {isConfirmed
                            ? "Thank you for booking with CineBook!"
                            : "This ticket has been cancelled."}
                    </p>

                    <small>
                        Demo ticket — not valid for theatre entry.
                    </small>
                </div>
            </div>

            <div className="ticket-actions">
                {isConfirmed && (
                    <button
                        className="print-ticket-btn"
                        onClick={() => window.print()}
                    >
                        <FaPrint /> Print / Save Ticket
                    </button>
                )}

                <Link
                    to="/my-bookings"
                    className="ticket-outline-btn"
                >
                    My Bookings
                </Link>

                <Link
                    to="/"
                    className="ticket-outline-btn"
                >
                    Back to Home
                </Link>
            </div>
        </main>
    )
}

export default TicketConfirmation
