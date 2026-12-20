import {
    createContext,
    useContext,
    useState
} from 'react'

import { useMovies } from './MovieContext'
import { useTheatres } from './TheatreContext'
import { getBookings } from '../utils/bookingStorage'

import {
    normalizeDate,
    normalizeTime,
    getDurationMinutes,
    getStartTime,
    screeningsOverlap
} from '../utils/screeningUtils'

const ScreeningContext = createContext(null)

const STORAGE_KEY = "cinebook_screenings"

export function ScreeningProvider({ children }) {
    const { movies } = useMovies()
    const { theatres } = useTheatres()

    const [screenings, setScreenings] = useState(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY)

            return stored ? JSON.parse(stored) : []
        } catch {
            return []
        }
    })

    function updateStorage(updatedScreenings) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updatedScreenings)
        )

        setScreenings(updatedScreenings)
    }

    function hasConfirmedBookings(screening) {
        return getBookings().some(booking =>
            booking.status === "Confirmed" &&
            (
                booking.screeningId === screening.id ||
                (
                    !booking.screeningId &&
                    booking.movieId === screening.movieId &&
                    booking.theatreId === screening.theatreId &&
                    normalizeDate(booking.date) === screening.date &&
                    normalizeTime(booking.time) === screening.time
                )
            )
        )
    }

    function validateScreening(data, editingId = null) {
        const movie = movies.find(
            movie => movie.id === Number(data.movieId)
        )

        const theatre = theatres.find(
            theatre => theatre.id === Number(data.theatreId)
        )

        if (!movie || !theatre) {
            return {
                success: false,
                message: "Select a valid movie and theatre."
            }
        }

        if (movie.status !== "Now Showing") {
            return {
                success: false,
                message: "Only Now Showing movies can be scheduled."
            }
        }

        const date = normalizeDate(data.date)
        const time = normalizeTime(data.time)

        const startTime = getStartTime(date, time)

        if (!Number.isFinite(startTime) || startTime <= Date.now()) {
            return {
                success: false,
                message: "Select a valid future date and time."
            }
        }

        const durationMinutes = getDurationMinutes(movie.duration)

        if (durationMinutes <= 0) {
            return {
                success: false,
                message: "The movie has an invalid duration."
            }
        }

        const screening = {
            movieId: movie.id,
            theatreId: theatre.id,
            date,
            time,
            durationMinutes
        }

        const conflict = screenings.find(existing =>
            existing.id !== editingId &&
            screeningsOverlap(existing, screening)
        )

        if (conflict) {
            return {
                success: false,
                message: "This theatre screen already has an overlapping screening."
            }
        }

        const legacyConflict = getBookings().some(booking => {
            if (
                booking.status !== "Confirmed" ||
                booking.screeningId ||
                booking.theatreId !== theatre.id
            ) {
                return false
            }

            const sameScreening =
                booking.movieId === screening.movieId &&
                normalizeDate(booking.date) === screening.date &&
                normalizeTime(booking.time) === screening.time

            if (sameScreening) return false

            const bookedMovie = movies.find(
                item => item.id === booking.movieId
            )

            const bookedDuration = getDurationMinutes(
                bookedMovie?.duration
            )

            if (!bookedDuration) {
                return normalizeDate(booking.date) === screening.date
            }

            return screeningsOverlap(
                {
                    theatreId: booking.theatreId,
                    date: booking.date,
                    time: booking.time,
                    durationMinutes: bookedDuration
                },
                screening
            )
        })

        if (legacyConflict) {
            return {
                success: false,
                message: "This screening conflicts with an existing confirmed booking."
            }
        }

        return {
            success: true,
            screening
        }
    }

    function addScreening(data) {
        const result = validateScreening(data)

        if (!result.success) return result

        const newScreening = {
            ...result.screening,
            id: crypto.randomUUID()
        }

        updateStorage([
            ...screenings,
            newScreening
        ])

        return {
            success: true,
            message: "Screening added successfully."
        }
    }

    function editScreening(id, data) {
        const existing = screenings.find(
            screening => screening.id === id
        )

        if (!existing) {
            return {
                success: false,
                message: "Screening not found."
            }
        }

        if (hasConfirmedBookings(existing)) {
            return {
                success: false,
                message: "Cannot edit a screening with confirmed bookings."
            }
        }

        const result = validateScreening(data, id)

        if (!result.success) return result

        updateStorage(
            screenings.map(screening =>
                screening.id === id
                    ? { ...result.screening, id }
                    : screening
            )
        )

        return {
            success: true,
            message: "Screening updated successfully."
        }
    }

    function deleteScreening(id) {
        const screening = screenings.find(
            screening => screening.id === id
        )

        if (!screening) {
            return {
                success: false,
                message: "Screening not found."
            }
        }

        if (hasConfirmedBookings(screening)) {
            return {
                success: false,
                message: "Cannot delete a screening with confirmed bookings."
            }
        }

        updateStorage(
            screenings.filter(screening => screening.id !== id)
        )

        return {
            success: true,
            message: "Screening deleted successfully."
        }
    }

    const activeScreenings = screenings.filter(screening =>
        movies.some(movie => movie.id === screening.movieId) &&
        theatres.some(theatre => theatre.id === screening.theatreId)
    )

    return (
        <ScreeningContext.Provider
            value={{
                screenings: activeScreenings,
                addScreening,
                editScreening,
                deleteScreening
            }}
        >
            {children}
        </ScreeningContext.Provider>
    )
}

export function useScreenings() {
    return useContext(ScreeningContext)
}