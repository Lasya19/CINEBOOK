import {
    normalizeDate,
    normalizeTime
} from './screeningUtils'

const STORAGE_KEY = "cinebook_bookings"

export function getBookings() {
    try {
        const bookings = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        )

        return Array.isArray(bookings) ? bookings : []
    } catch {
        return []
    }
}

export function saveBooking(booking) {
    const bookings = getBookings()

    const bookedSeats = getBookedSeats(
        booking.movieId,
        booking.theatreId,
        booking.date,
        booking.time,
        booking.screeningId
    )

    const unavailableSeats = booking.seats.filter(
        seat => bookedSeats.includes(seat)
    )

    if (unavailableSeats.length > 0) {
        throw new Error(
            "Some selected seats are already booked."
        )
    }

    bookings.push(booking)

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    )
}

export function getBookingById(id) {
    return getBookings().find(
        booking => booking.id === id
    )
}

export function getUserBookings(userId) {
    return getBookings()
        .filter(
            booking => booking.userId === userId
        )
        .sort(
            (a, b) =>
                new Date(b.bookedAt) -
                new Date(a.bookedAt)
        )
}

export function cancelBooking(bookingId, userId) {
    let currentUser

    try {
        currentUser = JSON.parse(
            localStorage.getItem("cinebook_current_user")
        )
    } catch {
        return false
    }

    if (
        !currentUser ||
        currentUser.role === "admin" ||
        currentUser.id !== userId
    ) {
        return false
    }

    const bookings = getBookings()

    const booking = bookings.find(
        booking =>
            booking.id === bookingId &&
            booking.userId === userId &&
            booking.status === "Confirmed"
    )

    if (!booking) {
        return false
    }

    booking.status = "Cancelled"

    booking.cancelledAt = new Date().toISOString()

    booking.cancelledBy = "Customer"

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    )

    return true
}

export function getBookedSeats(
    movieId,
    theatreId,
    date,
    time,
    screeningId
) {
    const seats = getBookings()
        .filter(booking => {
            if (booking.status !== "Confirmed") {
                return false
            }

            if (screeningId && booking.screeningId) {
                return (
                    String(booking.screeningId) ===
                    String(screeningId)
                )
            }

            return (
                String(booking.movieId) === String(movieId) &&
                String(booking.theatreId) === String(theatreId) &&
                normalizeDate(booking.date) === normalizeDate(date) &&
                normalizeTime(booking.time) === normalizeTime(time)
            )
        })
        .flatMap(booking => booking.seats || [])

    return [...new Set(seats)]
}