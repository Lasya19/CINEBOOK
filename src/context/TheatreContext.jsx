import { createContext, useContext, useState } from 'react'
import initialTheatres from '../data/theatres'
import { getBookings } from '../utils/bookingStorage'

const TheatreContext = createContext(null)

export function TheatreProvider({ children }) {
    const [theatres, setTheatres] = useState(() => {
        try {
            const storedTheatres = localStorage.getItem(
                "cinebook_theatres"
            )

            return storedTheatres
                ? JSON.parse(storedTheatres)
                : initialTheatres
        } catch {
            return initialTheatres
        }
    })

    function updateStorage(updatedTheatres) {
        localStorage.setItem(
            "cinebook_theatres",
            JSON.stringify(updatedTheatres)
        )

        setTheatres(updatedTheatres)
    }

    function addTheatre(theatre) {
        const newTheatre = {
            ...theatre,
            id: Date.now()
        }

        updateStorage([
            ...theatres,
            newTheatre
        ])
    }

    function editTheatre(id, updatedTheatre) {
        const updatedTheatres = theatres.map(theatre =>
            theatre.id === id
                ? { ...theatre, ...updatedTheatre, id }
                : theatre
        )

        updateStorage(updatedTheatres)
    }

    function deleteTheatre(id) {
        const activeBookings = getBookings().some(
            booking =>
                booking.theatreId === id &&
                booking.status === "Confirmed"
        )

        if (activeBookings) {
            return {
                success: false,
                message: "Cannot delete a theatre with confirmed bookings."
            }
        }

        updateStorage(
            theatres.filter(theatre => theatre.id !== id)
        )

        return { success: true }
    }

    return (
        <TheatreContext.Provider
            value={{
                theatres,
                addTheatre,
                editTheatre,
                deleteTheatre
            }}
        >
            {children}
        </TheatreContext.Provider>
    )
}

export function useTheatres() {
    return useContext(TheatreContext)
}