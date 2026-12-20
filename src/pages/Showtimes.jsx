import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
    FaArrowLeft,
    FaMapMarkerAlt,
    FaCalendarAlt,
    FaFilm
} from 'react-icons/fa'

import { useMovies } from '../context/MovieContext'
import { useTheatres } from '../context/TheatreContext'
import { useScreenings } from '../context/ScreeningContext'

import {
    getNextDates,
    getStartTime,
    formatTime
} from '../utils/screeningUtils'

import { getBookedSeats } from '../utils/bookingStorage'

function Showtimes() {
    const { id } = useParams()

    const { movies } = useMovies()
    const { theatres } = useTheatres()
    const { screenings } = useScreenings()

    const [dates] = useState(() => getNextDates(7))

    const [selectedDate, setSelectedDate] = useState(
        dates[0].value
    )

    const movie = movies.find(
        movie => movie.id === Number(id)
    )

    if (!movie || movie.status !== "Now Showing") {
        return (
            <main className="placeholder-page">
                <h2>Movie not available for booking</h2>

                <Link to="/movies" className="explore-btn">
                    Back to Movies
                </Link>
            </main>
        )
    }

    const availableScreenings = screenings
        .filter(screening =>
            screening.movieId === movie.id &&
            screening.date === selectedDate &&
            getStartTime(
                screening.date,
                screening.time
            ) > Date.now()
        )
        .sort((a, b) => a.time.localeCompare(b.time))

    const availableTheatres = theatres.filter(theatre =>
        availableScreenings.some(
            screening => screening.theatreId === theatre.id
        )
    )

    return (
        <main className="showtimes-page">
            <Link
                to={`/movie/${movie.id}`}
                className="back-link"
            >
                <FaArrowLeft /> Back to Movie Details
            </Link>

            <div className="showtimes-header">
                <h1>{movie.title}</h1>

                <p>
                    {movie.language} · {movie.genre} ·{" "}
                    {movie.duration} · {movie.certificate}
                </p>
            </div>

            <div className="date-section">
                <h3>
                    <FaCalendarAlt /> Select Date
                </h3>

                <div className="date-list">
                    {dates.map(date => (
                        <button
                            key={date.value}
                            className={
                                selectedDate === date.value
                                    ? "date-card active-date"
                                    : "date-card"
                            }
                            onClick={() =>
                                setSelectedDate(date.value)
                            }
                        >
                            <span>{date.day}</span>

                            <strong>{date.date}</strong>

                            <span>{date.month}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="theatres-section">
                <h3>Available Theatres</h3>

                <p>
                    Select a theatre and screening time.
                </p>

                <div className="theatre-list">
                    {availableTheatres.map(theatre => {
                        const theatreScreenings =
                            availableScreenings.filter(
                                screening =>
                                    screening.theatreId === theatre.id
                            )

                        return (
                            <div
                                className="theatre-card"
                                key={theatre.id}
                            >
                                <div className="theatre-info">
                                    <h3>{theatre.name}</h3>

                                    <p>
                                        <FaMapMarkerAlt />{" "}
                                        {theatre.location}
                                    </p>

                                    <p>
                                        <FaFilm />{" "}
                                        {theatre.screen} · {theatre.format}
                                    </p>

                                    <p>{theatre.sound}</p>

                                    <p>
                                        Standard: ₹{theatre.standardPrice}
                                    </p>

                                    <p>
                                        Premium: ₹{theatre.premiumPrice}
                                    </p>
                                </div>

                                <div className="showtime-list">
                                    {theatreScreenings.map(screening => {
                                        const bookedSeats = getBookedSeats(
                                            movie.id,
                                            theatre.id,
                                            screening.date,
                                            screening.time,
                                            screening.id
                                        )

                                        const soldOut =
                                            bookedSeats.length >= 80

                                        return soldOut ? (
                                            <button
                                                key={screening.id}
                                                className="showtime-btn"
                                                disabled
                                                style={{
                                                    color: "#999",
                                                    borderColor: "#ccc",
                                                    cursor: "not-allowed"
                                                }}
                                            >
                                                {formatTime(screening.time)}

                                                <small className="d-block">
                                                    Sold Out
                                                </small>
                                            </button>
                                        ) : (
                                            <Link
                                                key={screening.id}
                                                to={`/seats?screeningId=${encodeURIComponent(screening.id)}`}
                                                className="showtime-btn"
                                            >
                                                {formatTime(screening.time)}

                                                <small className="d-block">
                                                    {80 - bookedSeats.length}
                                                    {" "}seats left
                                                </small>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {availableTheatres.length === 0 && (
                    <div className="no-movies">
                        <FaCalendarAlt
                            size={40}
                            color="#e83e55"
                        />

                        <h3 className="mt-3">
                            No screenings available
                        </h3>

                        <p>
                            Please select another date.
                        </p>
                    </div>
                )}
            </div>
        </main>
    )
}

export default Showtimes