import { useState } from 'react'
import {
    Link,
    useSearchParams,
    useNavigate
} from 'react-router-dom'

import {
    FaArrowLeft,
    FaTicketAlt
} from 'react-icons/fa'

import { useMovies } from '../context/MovieContext'
import { useTheatres } from '../context/TheatreContext'
import { useScreenings } from '../context/ScreeningContext'
import { useAuth } from '../context/AuthContext'

import Seat from '../components/Seat'

import {
    getBookedSeats,
    saveBooking
} from '../utils/bookingStorage'

import {
    formatTime,
    getStartTime
} from '../utils/screeningUtils'

const rows = [
    "A", "B", "C", "D",
    "E", "F", "G", "H"
]

const seatNumbers = Array.from(
    { length: 10 },
    (_, index) => index + 1
)

function SeatSelection() {
    const [searchParams] = useSearchParams()

    const screeningId = searchParams.get("screeningId")

    return (
        <ScreeningSeats
            key={screeningId}
            screeningId={screeningId}
        />
    )
}

function ScreeningSeats({ screeningId }) {
    const navigate = useNavigate()

    const { movies } = useMovies()
    const { theatres } = useTheatres()
    const { screenings } = useScreenings()
    const { user } = useAuth()

    const [selectedSeats, setSelectedSeats] = useState([])
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const screening = screenings.find(
        screening => String(screening.id) === screeningId
    )

    const movie = movies.find(
        movie => movie.id === screening?.movieId
    )

    const theatre = theatres.find(
        theatre => theatre.id === screening?.theatreId
    )

    if (
        !screening ||
        !movie ||
        !theatre ||
        movie.status !== "Now Showing" ||
        getStartTime(
            screening.date,
            screening.time
        ) <= Date.now()
    ) {
        return (
            <main className="placeholder-page">
                <h2>Screening unavailable</h2>

                <p>
                    This screening is invalid, removed
                    or has already started.
                </p>

                <Link
                    to="/movies"
                    className="explore-btn"
                >
                    Back to Movies
                </Link>
            </main>
        )
    }

    const bookedSeats = getBookedSeats(
        movie.id,
        theatre.id,
        screening.date,
        screening.time,
        screening.id
    )

    function isPremium(seat) {
        return ["F", "G", "H"].includes(seat[0])
    }

    function getSeatPrice(seat) {
        return isPremium(seat)
            ? Number(theatre.premiumPrice)
            : Number(theatre.standardPrice)
    }

    const totalAmount = selectedSeats.reduce(
        (total, seat) => total + getSeatPrice(seat),
        0
    )

    function handleSeatSelection(seat) {
        setError("")

        if (bookedSeats.includes(seat) || submitting) {
            return
        }

        if (selectedSeats.includes(seat)) {
            setSelectedSeats(previous =>
                previous.filter(item => item !== seat)
            )
        } else {
            if (selectedSeats.length >= 6) {
                setError(
                    "You can select a maximum of 6 seats."
                )

                return
            }

            setSelectedSeats(previous => [
                ...previous,
                seat
            ])
        }
    }

    function handleBooking() {
        setError("")

        if (submitting) return

        if (!user) {
            navigate("/login", {
                state: {
                    from: {
                        pathname: "/seats",
                        search: `?screeningId=${encodeURIComponent(screeningId)}`
                    }
                }
            })

            return
        }

        if (user.role === "admin") {
            setError(
                "Please log in with a customer account to book tickets."
            )

            return
        }

        if (selectedSeats.length === 0) {
            setError(
                "Please select at least one seat."
            )

            return
        }

        if (
            getStartTime(
                screening.date,
                screening.time
            ) <= Date.now()
        ) {
            setError(
                "This screening has already started."
            )

            return
        }

        const latestBookedSeats = getBookedSeats(
            movie.id,
            theatre.id,
            screening.date,
            screening.time,
            screening.id
        )

        const unavailableSeats = selectedSeats.filter(
            seat => latestBookedSeats.includes(seat)
        )

        if (unavailableSeats.length > 0) {
            setSelectedSeats(previous =>
                previous.filter(
                    seat => !unavailableSeats.includes(seat)
                )
            )

            setError(
                "Some selected seats are no longer available."
            )

            return
        }

        setSubmitting(true)

        const booking = {
            id: "CB-" + crypto.randomUUID(),

            screeningId: screening.id,

            userId: user.id,

            customerName: user.name,

            customerEmail: user.email,

            movieId: movie.id,

            movieTitle: movie.title,

            poster: movie.poster,

            language: movie.language,

            theatreId: theatre.id,

            theatreName: theatre.name,

            theatreLocation: theatre.location,

            screen: theatre.screen,

            format: theatre.format,

            date: screening.date,

            time: formatTime(screening.time),

            seats: [...selectedSeats].sort(
                (a, b) => a.localeCompare(
                    b,
                    undefined,
                    { numeric: true }
                )
            ),

            ticketCount: selectedSeats.length,

            totalAmount,

            bookedAt: new Date().toISOString(),

            status: "Confirmed"
        }

        try {
            saveBooking(booking)

            navigate(`/ticket/${booking.id}`)
        } catch (err) {
            setError(
                err.message || "Unable to save booking."
            )

            setSubmitting(false)
        }
    }

    return (
        <main className="seat-selection-page">
            <Link
                to={`/showtimes/${movie.id}`}
                className="back-link"
            >
                <FaArrowLeft /> Back to Showtimes
            </Link>

            <div className="seat-page-header">
                <h1>{movie.title}</h1>

                <p>
                    {theatre.name} · {theatre.screen}
                </p>

                <p>
                    {theatre.location} · {theatre.format}
                </p>

                <p>
                    {screening.date} · {formatTime(screening.time)}
                </p>

                <p>
                    Available Seats: {80 - bookedSeats.length}/80
                </p>
            </div>

            <div className="seat-layout">
                <div className="screen">
                    <div className="screen-shape"></div>

                    <p>SCREEN THIS WAY</p>
                </div>

                <div className="seat-map-scroll">
                    <div className="seat-map">
                        {rows.map((row, index) => (
                            <div key={row}>
                                {index === 0 && (
                                    <div className="seat-category">
                                        Standard - ₹{theatre.standardPrice}
                                    </div>
                                )}

                                {index === 5 && (
                                    <div className="seat-category premium-category">
                                        Premium - ₹{theatre.premiumPrice}
                                    </div>
                                )}

                                <div className="seat-row">
                                    <span className="row-label">
                                        {row}
                                    </span>

                                    {seatNumbers.map(number => {
                                        const seat = row + number

                                        return (
                                            <div
                                                key={seat}
                                                className={
                                                    number === 6
                                                        ? "seat-wrapper aisle"
                                                        : "seat-wrapper"
                                                }
                                            >
                                                <Seat
                                                    seat={seat}
                                                    booked={
                                                        bookedSeats.includes(seat)
                                                    }
                                                    selected={
                                                        selectedSeats.includes(seat)
                                                    }
                                                    premium={
                                                        isPremium(seat)
                                                    }
                                                    onSelect={
                                                        handleSeatSelection
                                                    }
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="seat-legend">
                    <div>
                        <span className="legend-box available-legend"></span>
                        Available
                    </div>

                    <div>
                        <span className="legend-box premium-legend"></span>
                        Premium
                    </div>

                    <div>
                        <span className="legend-box selected-legend"></span>
                        Selected
                    </div>

                    <div>
                        <span className="legend-box booked-legend"></span>
                        Booked
                    </div>
                </div>
            </div>

            <div className="booking-summary">
                <div>
                    <h4>Booking Summary</h4>

                    <p>
                        Customer: {user?.name || "Guest"}
                    </p>

                    <p>
                        Selected Seats:{" "}
                        {selectedSeats.length > 0
                            ? selectedSeats.join(", ")
                            : "None"}
                    </p>

                    <p>
                        Number of Tickets: {selectedSeats.length}
                    </p>

                    <small>
                        Maximum 6 seats per booking
                    </small>
                </div>

                <div className="booking-total">
                    <p>Total Amount</p>

                    <h2>₹{totalAmount}</h2>

                    <button
                        className="confirm-booking-btn"
                        onClick={handleBooking}
                        disabled={
                            selectedSeats.length === 0 ||
                            submitting
                        }
                    >
                        <FaTicketAlt />{" "}

                        {submitting
                            ? "Booking..."
                            : "Confirm Booking"}
                    </button>
                </div>

                {error && (
                    <p className="seat-error" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </main>
    )
}

export default SeatSelection