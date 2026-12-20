import { useState } from 'react'
import {
    FaTicketAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaRupeeSign,
    FaSearch,
    FaEye,
    FaTimes
} from 'react-icons/fa'

import { getBookings } from '../utils/bookingStorage'

function ManageBookings() {
    const bookings = getBookings()

    const [search, setSearch] = useState("")
    const [filter, setFilter] = useState("All")
    const [selectedBookingId, setSelectedBookingId] = useState(null)

    const selectedBooking = bookings.find(
        booking => booking.id === selectedBookingId
    )

    const confirmedBookings = bookings.filter(
        booking => booking.status === "Confirmed"
    )

    const cancelledBookings = bookings.filter(
        booking => booking.status === "Cancelled"
    )

    const totalAmount = confirmedBookings.reduce(
        (total, booking) =>
            total + Number(booking.totalAmount),
        0
    )

    const filteredBookings = bookings
        .filter(booking => {
            const text = `
                ${booking.id}
                ${booking.movieTitle}
                ${booking.customerName}
                ${booking.customerEmail}
                ${booking.theatreName}
            `.toLowerCase()

            const matchesSearch = text.includes(
                search.toLowerCase()
            )

            const matchesFilter =
                filter === "All" ||
                booking.status === filter

            return matchesSearch && matchesFilter
        })
        .sort(
            (a, b) =>
                new Date(b.bookedAt) -
                new Date(a.bookedAt)
        )

    return (
        <section className="manage-bookings">
            <div className="admin-section-heading">
                <div>
                    <h2>Manage Bookings</h2>

                    <p>
                        View and monitor all CineBook reservations.
                    </p>
                </div>
            </div>

            <div className="admin-stats">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <FaTicketAlt />
                    </div>

                    <h2>{bookings.length}</h2>

                    <p>Total Bookings</p>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <FaCheckCircle />
                    </div>

                    <h2>{confirmedBookings.length}</h2>

                    <p>Confirmed Bookings</p>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <FaTimesCircle />
                    </div>

                    <h2>{cancelledBookings.length}</h2>

                    <p>Cancelled Bookings</p>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <FaRupeeSign />
                    </div>

                    <h2>
                        ₹{totalAmount.toLocaleString("en-IN")}
                    </h2>

                    <p>Confirmed Booking Value</p>
                </div>
            </div>

            <div className="d-flex flex-wrap gap-3 mb-4">
                <div className="admin-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search booking, movie or customer..."
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                    />
                </div>

                <select
                    className="form-select w-auto"
                    value={filter}
                    onChange={e =>
                        setFilter(e.target.value)
                    }
                >
                    <option value="All">
                        All Bookings
                    </option>

                    <option value="Confirmed">
                        Confirmed
                    </option>

                    <option value="Cancelled">
                        Cancelled
                    </option>
                </select>

                <button
                    className="admin-secondary-btn"
                    onClick={() => {
                        setSearch("")
                        setFilter("All")
                    }}
                >
                    Reset
                </button>
            </div>

            {selectedBooking && (
                <div className="admin-form-card">
                    <div className="admin-section-heading">
                        <h3>Booking Details</h3>

                        <button
                            className="close-form-btn"
                            onClick={() =>
                                setSelectedBookingId(null)
                            }
                            aria-label="Close booking details"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <div className="admin-form-grid">
                        <div>
                            <small className="text-muted">
                                Booking ID
                            </small>

                            <p style={{ overflowWrap: "anywhere" }}>
                                {selectedBooking.id}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Booking Status
                            </small>

                            <p>
                                <span
                                    className={
                                        selectedBooking.status === "Confirmed"
                                            ? "status-confirmed"
                                            : "status-cancelled"
                                    }
                                >
                                    {selectedBooking.status}
                                </span>
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Customer Name
                            </small>

                            <p>
                                {selectedBooking.customerName || "Guest"}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Customer Email
                            </small>

                            <p>
                                {selectedBooking.customerEmail || "Not available"}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Movie
                            </small>

                            <p>
                                {selectedBooking.movieTitle}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Theatre
                            </small>

                            <p>
                                {selectedBooking.theatreName}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Theatre Location
                            </small>

                            <p>
                                {selectedBooking.theatreLocation}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Screen
                            </small>

                            <p>
                                {selectedBooking.screen}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Show Date
                            </small>

                            <p>
                                {selectedBooking.date}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Show Time
                            </small>

                            <p>
                                {selectedBooking.time}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Language
                            </small>

                            <p>
                                {selectedBooking.language}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Format
                            </small>

                            <p>
                                {selectedBooking.format}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Seat Numbers
                            </small>

                            <p>
                                {(selectedBooking.seats || []).join(", ")}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Number of Tickets
                            </small>

                            <p>
                                {selectedBooking.ticketCount}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Total Amount
                            </small>

                            <p className="fw-bold">
                                ₹{selectedBooking.totalAmount}
                            </p>
                        </div>

                        <div>
                            <small className="text-muted">
                                Booked At
                            </small>

                            <p>
                                {selectedBooking.bookedAt
                                    ? new Date(
                                        selectedBooking.bookedAt
                                    ).toLocaleString("en-IN")
                                    : "Not available"}
                            </p>
                        </div>

                        {selectedBooking.status === "Cancelled" && (
                            <>
                                <div>
                                    <small className="text-muted">
                                        Cancelled By
                                    </small>

                                    <p>
                                        {selectedBooking.cancelledBy ||
                                            "Not recorded"}
                                    </p>
                                </div>

                                <div>
                                    <small className="text-muted">
                                        Cancelled At
                                    </small>

                                    <p>
                                        {selectedBooking.cancelledAt
                                            ? new Date(
                                                selectedBooking.cancelledAt
                                            ).toLocaleString("en-IN")
                                            : "Not recorded"}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="admin-form-actions">
                        <button
                            className="admin-secondary-btn"
                            onClick={() =>
                                setSelectedBookingId(null)
                            }
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Movie</th>
                            <th>Theatre</th>
                            <th>Show Date</th>
                            <th>Show Time</th>
                            <th>Seats</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredBookings.map(booking => (
                            <tr key={booking.id}>
                                <td>
                                    <strong>
                                        {booking.customerName || "Guest"}
                                    </strong>

                                    <div className="small text-muted">
                                        {booking.customerEmail}
                                    </div>
                                </td>

                                <td>
                                    {booking.movieTitle}
                                </td>

                                <td>
                                    {booking.theatreName}

                                    <div className="small text-muted">
                                        {booking.screen}
                                    </div>
                                </td>

                                <td>{booking.date}</td>

                                <td>{booking.time}</td>

                                <td>
                                    {(booking.seats || []).join(", ")}
                                </td>

                                <td>
                                    ₹{booking.totalAmount}
                                </td>

                                <td>
                                    <span
                                        className={
                                            booking.status === "Confirmed"
                                                ? "status-confirmed"
                                                : "status-cancelled"
                                        }
                                    >
                                        {booking.status}
                                    </span>
                                </td>

                                <td>
                                    <div className="admin-table-actions">
                                        <button
                                            className="admin-edit-btn"
                                            title="View Booking"
                                            aria-label="View booking details"
                                            onClick={() =>
                                                setSelectedBookingId(
                                                    booking.id
                                                )
                                            }
                                        >
                                            <FaEye />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredBookings.length === 0 && (
                            <tr>
                                <td
                                    colSpan="9"
                                    className="text-center"
                                >
                                    No bookings found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

export default ManageBookings