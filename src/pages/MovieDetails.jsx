import { Link, useParams } from 'react-router-dom'
import {
    FaStar,
    FaTicketAlt,
    FaArrowLeft,
    FaClock,
    FaLanguage,
    FaFilm
} from 'react-icons/fa'
import { useMovies } from '../context/MovieContext'

function MovieDetails() {
    const { id } = useParams()
    const { movies } = useMovies()

    const movie = movies.find(
        movie => movie.id === Number(id)
    )

    if (!movie) {
        return (
            <main className="placeholder-page">
                <h2>Movie not found</h2>

                <p>
                    This movie is no longer available.
                </p>

                <Link to="/movies" className="explore-btn">
                    Back to Movies
                </Link>
            </main>
        )
    }

    return (
        <main className="movie-details-page">
            <Link to="/movies" className="back-link">
                <FaArrowLeft /> Back to Movies
            </Link>

            <div className="movie-details-container">
                <div className="movie-details-poster">
                    <img
                        src={movie.poster}
                        alt={movie.title}
                    />
                </div>

                <div className="movie-details-info">
                    <h1>{movie.title}</h1>

                    <div className="movie-detail-rating">
                        <FaStar /> {movie.rating}/10
                    </div>

                    <div className="movie-meta">
                        <span>
                            <FaLanguage /> {movie.language}
                        </span>

                        <span>
                            <FaFilm /> {movie.genre}
                        </span>

                        <span>
                            <FaClock /> {movie.duration}
                        </span>

                        <span>
                            {movie.certificate}
                        </span>
                    </div>

                    <p className="movie-status">
                        {movie.status}
                    </p>

                    <h3>About the Movie</h3>

                    <p className="movie-description">
                        {movie.description}
                    </p>

                    {movie.status === "Now Showing" ? (
                        <Link
                            to={`/showtimes/${movie.id}`}
                            className="explore-btn"
                        >
                            <FaTicketAlt /> Book Tickets
                        </Link>
                    ) : (
                        <button
                            className="coming-soon-btn"
                            disabled
                        >
                            Coming Soon
                        </button>
                    )}
                </div>
            </div>
        </main>
    )
}

export default MovieDetails