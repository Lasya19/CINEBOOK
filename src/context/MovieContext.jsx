import { createContext, useContext, useState } from 'react'
import initialMovies from '../data/movies'
import { getBookings } from '../utils/bookingStorage'

const MovieContext = createContext(null)

export function MovieProvider({ children }) {
    const [movies, setMovies] = useState(() => {
        try {
            const storedMovies = localStorage.getItem("cinebook_movies")

            return storedMovies
                ? JSON.parse(storedMovies)
                : initialMovies
        } catch {
            return initialMovies
        }
    })

    function updateStorage(updatedMovies) {
        localStorage.setItem(
            "cinebook_movies",
            JSON.stringify(updatedMovies)
        )

        setMovies(updatedMovies)
    }

    function addMovie(movie) {
        const newMovie = {
            ...movie,
            id: Date.now()
        }

        updateStorage([...movies, newMovie])
    }

    function editMovie(id, updatedMovie) {
        const updatedMovies = movies.map(movie =>
            movie.id === id
                ? { ...movie, ...updatedMovie, id }
                : movie
        )

        updateStorage(updatedMovies)
    }

    function deleteMovie(id) {
        const activeBookings = getBookings().some(
            booking =>
                booking.movieId === id &&
                booking.status === "Confirmed"
        )

        if (activeBookings) {
            return {
                success: false,
                message: "Cannot delete a movie with confirmed bookings."
            }
        }

        updateStorage(
            movies.filter(movie => movie.id !== id)
        )

        return { success: true }
    }

    return (
        <MovieContext.Provider
            value={{
                movies,
                addMovie,
                editMovie,
                deleteMovie
            }}
        >
            {children}
        </MovieContext.Provider>
    )
}

export function useMovies() {
    return useContext(MovieContext)
}