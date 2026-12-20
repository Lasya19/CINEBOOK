import { useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import MovieCard from '../components/MovieCard'
import { useMovies } from '../context/MovieContext'

function Movies() {
    const { movies } = useMovies()

    const [search, setSearch] = useState("")
    const [language, setLanguage] = useState("All")
    const [genre, setGenre] = useState("All")

    const nowShowing = movies.filter(
        movie => movie.status === "Now Showing"
    )

    const languages = [
        ...new Set(nowShowing.map(movie => movie.language))
    ]

    const genres = [
        ...new Set(nowShowing.map(movie => movie.genre))
    ]

    const filteredMovies = nowShowing.filter(movie =>
        movie.title.toLowerCase().includes(
            search.toLowerCase()
        ) &&
        (language === "All" || movie.language === language) &&
        (genre === "All" || movie.genre === genre)
    )

    function resetFilters() {
        setSearch("")
        setLanguage("All")
        setGenre("All")
    }

    return (
        <main className="movies-page">
            <h1>Explore Movies</h1>

            <p>
                Find your favourite movie and book your tickets.
            </p>

            <div className="movie-filters">
                <div className="search-box">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search movies..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                >
                    <option value="All">
                        All Languages
                    </option>

                    {languages.map(language => (
                        <option key={language}>
                            {language}
                        </option>
                    ))}
                </select>

                <select
                    value={genre}
                    onChange={e => setGenre(e.target.value)}
                >
                    <option value="All">
                        All Genres
                    </option>

                    {genres.map(genre => (
                        <option key={genre}>
                            {genre}
                        </option>
                    ))}
                </select>

                <button
                    className="reset-btn"
                    onClick={resetFilters}
                >
                    Reset Filters
                </button>
            </div>

            <p>{filteredMovies.length} movies found</p>

            {filteredMovies.length > 0 ? (
                <div className="movie-grid">
                    {filteredMovies.map(movie => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                        />
                    ))}
                </div>
            ) : (
                <div className="no-movies">
                    <h3>No movies found</h3>

                    <p>Try changing your search or filters.</p>
                </div>
            )}
        </main>
    )
}

export default Movies