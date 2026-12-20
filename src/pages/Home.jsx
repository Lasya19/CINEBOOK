import { Link } from 'react-router-dom'
import {
    FaTicketAlt,
    FaCouch,
    FaMobileAlt,
    FaArrowRight
} from 'react-icons/fa'
import MovieCard from '../components/MovieCard'
import { useMovies } from '../context/MovieContext'

function Home() {
    const { movies } = useMovies()

    const nowShowing = movies.filter(
        movie => movie.status === "Now Showing"
    )

    const comingSoon = movies.filter(
        movie => movie.status === "Coming Soon"
    )

    return (
        <main>
            <section className="hero">
                <div className="hero-content">
                    <span className="hero-label">
                        WELCOME TO CINEBOOK
                    </span>

                    <h1>
                        Your next movie starts <span>here.</span>
                    </h1>

                    <p>
                        Discover the latest movies, choose your
                        favourite seats and enjoy a seamless
                        movie ticket booking experience.
                    </p>

                    <Link
                        to="/movies"
                        className="explore-btn"
                    >
                        Explore Movies <FaArrowRight />
                    </Link>
                </div>
            </section>

            <section className="features">
                <div className="feature-card">
                    <FaTicketAlt />

                    <h3>Easy Booking</h3>

                    <p>
                        Book movie tickets in just a few clicks.
                    </p>
                </div>

                <div className="feature-card">
                    <FaCouch />

                    <h3>Choose Your Seats</h3>

                    <p>
                        Select your favourite seats effortlessly.
                    </p>
                </div>

                <div className="feature-card">
                    <FaMobileAlt />

                    <h3>Digital Tickets</h3>

                    <p>
                        Access your tickets anytime, anywhere
                        on this browser.
                    </p>
                </div>
            </section>

            <section className="movie-section">
                <div className="section-heading">
                    <h2>Now Showing</h2>

                    <Link to="/movies">
                        View All <FaArrowRight />
                    </Link>
                </div>

                <p>Book tickets for your favourite movies.</p>

                <div className="movie-grid">
                    {nowShowing.slice(0, 4).map(movie => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                        />
                    ))}
                </div>

                {nowShowing.length === 0 && (
                    <p>No movies currently showing.</p>
                )}
            </section>

            <section className="movie-section">
                <div className="section-heading">
                    <h2>Coming Soon</h2>
                </div>

                <p>Get ready for upcoming movies.</p>

                <div className="movie-grid">
                    {comingSoon.map(movie => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                        />
                    ))}
                </div>

                {comingSoon.length === 0 && (
                    <p>No upcoming movies available.</p>
                )}
            </section>
        </main>
    )
}

export default Home