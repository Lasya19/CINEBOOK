import { Link } from 'react-router-dom'
import { FaStar, FaTicketAlt } from 'react-icons/fa'

function MovieCard({ movie }) {
    return (
        <div className="movie-card">
            <div className="poster-container">
                <img
                    src={movie.poster}
                    alt={movie.title}
                    className="movie-poster"
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none'
                    }}
                />

                <span className="movie-rating">
                    <FaStar /> {movie.rating}/10
                </span>
            </div>

            <div className="movie-info">
                <h3>{movie.title}</h3>

                <p>{movie.language} · {movie.genre}</p>

                <p>{movie.duration} · {movie.certificate}</p>

                {movie.status === "Now Showing" ? (
                    <Link
                        to={`/movie/${movie.id}`}
                        className="book-btn"
                    >
                        <FaTicketAlt /> Book Now
                    </Link>
                ) : (
                    <button className="coming-soon-btn" disabled>
                        Coming Soon
                    </button>
                )}
            </div>
        </div>
    )
}

export default MovieCard