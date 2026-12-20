import { useState } from 'react'
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaTimes
} from 'react-icons/fa'
import { useTheatres } from '../context/TheatreContext'
import { getBookings } from '../utils/bookingStorage'

const emptyTheatre = {
    name: "",
    location: "",
    screen: "",
    format: "2D",
    sound: "Dolby Atmos",
    standardPrice: "",
    premiumPrice: "",
    showtimes: ""
}

function ManageTheatres() {
    const {
        theatres,
        addTheatre,
        editTheatre,
        deleteTheatre
    } = useTheatres()

    const [search, setSearch] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState({ ...emptyTheatre })
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const filteredTheatres = theatres.filter(theatre =>
        theatre.name.toLowerCase().includes(
            search.toLowerCase()
        ) ||
        theatre.location.toLowerCase().includes(
            search.toLowerCase()
        )
    )

    function handleChange(e) {
        const { name, value } = e.target

        setForm(previous => ({
            ...previous,
            [name]: value
        }))
    }

    function openAddForm() {
        setEditingId(null)
        setForm({ ...emptyTheatre })
        setShowForm(true)
        setError("")
        setMessage("")
    }

    function openEditForm(theatre) {
        setEditingId(theatre.id)

        setForm({
            ...theatre,
            showtimes: theatre.showtimes.join(", ")
        })

        setShowForm(true)
        setError("")
        setMessage("")
    }

    function closeForm() {
        setShowForm(false)
        setEditingId(null)
        setForm({ ...emptyTheatre })
        setError("")
    }

    function handleSubmit(e) {
        e.preventDefault()

        setError("")
        setMessage("")

        if (
            !form.name.trim() ||
            !form.location.trim() ||
            !form.screen.trim()
        ) {
            setError("Please fill in all required fields.")
            return
        }

        const standardPrice = Number(form.standardPrice)
        const premiumPrice = Number(form.premiumPrice)

        if (
            !Number.isFinite(standardPrice) ||
            !Number.isFinite(premiumPrice) ||
            standardPrice <= 0 ||
            premiumPrice <= 0
        ) {
            setError("Ticket prices must be greater than zero.")
            return
        }

        if (premiumPrice < standardPrice) {
            setError(
                "Premium price cannot be less than standard price."
            )
            return
        }

        const showtimes = [
            ...new Set(
                form.showtimes
                    .split(",")
                    .map(time => time.trim().toUpperCase())
                    .filter(time => time !== "")
            )
        ]

        const timePattern =
            /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/

        if (
            showtimes.length === 0 ||
            showtimes.some(time => !timePattern.test(time))
        ) {
            setError(
                "Enter valid showtimes, for example 10:30 AM, 2:15 PM."
            )
            return
        }

        const normalizedTimes = [
            ...new Set(
                showtimes.map(time =>
                    time.replace(/^0/, "")
                )
            )
        ]

        if (editingId !== null) {
            const affectedBookings = getBookings().some(
                booking =>
                    booking.theatreId === editingId &&
                    booking.status === "Confirmed" &&
                    !normalizedTimes.includes(booking.time)
            )

            if (affectedBookings) {
                setError(
                    "Cannot remove showtimes with confirmed bookings."
                )
                return
            }
        }

        const duplicate = theatres.some(theatre =>
            theatre.id !== editingId &&
            theatre.name.toLowerCase() ===
                form.name.trim().toLowerCase() &&
            theatre.location.toLowerCase() ===
                form.location.trim().toLowerCase() &&
            theatre.screen.toLowerCase() ===
                form.screen.trim().toLowerCase()
        )

        if (duplicate) {
            setError("This theatre screen already exists.")
            return
        }

        const theatreData = {
            name: form.name.trim(),
            location: form.location.trim(),
            screen: form.screen.trim(),
            format: form.format,
            sound: form.sound,
            standardPrice,
            premiumPrice,
            showtimes: normalizedTimes
        }

        try {
            if (editingId !== null) {
                editTheatre(editingId, theatreData)
                setMessage("Theatre updated successfully.")
            } else {
                addTheatre(theatreData)
                setMessage("Theatre added successfully.")
            }

            closeForm()
        } catch {
            setError("Unable to save theatre.")
        }
    }

    function handleDelete(theatre) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${theatre.name}?`
        )

        if (!confirmed) return

        setError("")
        setMessage("")

        try {
            const result = deleteTheatre(theatre.id)

            if (result.success) {
                setMessage("Theatre deleted successfully.")
            } else {
                setError(result.message)
            }
        } catch {
            setError("Unable to delete theatre.")
        }
    }

    return (
        <section className="manage-theatres">
            <div className="admin-section-heading">
                <div>
                    <h2>Manage Theatres</h2>

                    <p>
                        Add, edit and manage your cinemas.
                    </p>
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={openAddForm}
                >
                    <FaPlus /> Add Theatre
                </button>
            </div>

            {message && (
                <div className="auth-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="auth-error">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="admin-form-card">
                    <div className="admin-section-heading">
                        <h3>
                            {editingId !== null
                                ? "Edit Theatre"
                                : "Add New Theatre"}
                        </h3>

                        <button
                            className="close-form-btn"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="admin-form-grid">
                            <div className="auth-field">
                                <label>Theatre Name</label>

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Location</label>

                                <input
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Screen</label>

                                <input
                                    name="screen"
                                    value={form.screen}
                                    onChange={handleChange}
                                    placeholder="Screen 1"
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Movie Format</label>

                                <select
                                    name="format"
                                    value={form.format}
                                    onChange={handleChange}
                                >
                                    <option>2D</option>
                                    <option>3D</option>
                                    <option>IMAX</option>
                                    <option>4DX</option>
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Sound System</label>

                                <select
                                    name="sound"
                                    value={form.sound}
                                    onChange={handleChange}
                                >
                                    <option>Dolby Atmos</option>
                                    <option>Dolby Digital</option>
                                    <option>DTS</option>
                                    <option>Standard</option>
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Standard Ticket Price</label>

                                <input
                                    type="number"
                                    name="standardPrice"
                                    value={form.standardPrice}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Premium Ticket Price</label>

                                <input
                                    type="number"
                                    name="premiumPrice"
                                    value={form.premiumPrice}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label>Showtimes</label>

                            <textarea
                                name="showtimes"
                                value={form.showtimes}
                                onChange={handleChange}
                                placeholder="10:30 AM, 2:15 PM, 6:30 PM"
                                rows="3"
                                required
                            />

                            <small>
                                Separate each showtime with a comma.
                            </small>
                        </div>

                        <div className="admin-form-actions">
                            <button
                                type="submit"
                                className="admin-primary-btn"
                            >
                                {editingId !== null
                                    ? "Update Theatre"
                                    : "Save Theatre"}
                            </button>

                            <button
                                type="button"
                                className="admin-secondary-btn"
                                onClick={closeForm}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="admin-search">
                <FaSearch />

                <input
                    placeholder="Search theatres..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Theatre</th>
                            <th>Location</th>
                            <th>Screen</th>
                            <th>Format</th>
                            <th>Standard</th>
                            <th>Premium</th>
                            <th>Showtimes</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredTheatres.map(theatre => (
                            <tr key={theatre.id}>
                                <td>
                                    <strong>{theatre.name}</strong>
                                </td>

                                <td>{theatre.location}</td>
                                <td>{theatre.screen}</td>
                                <td>{theatre.format}</td>

                                <td>
                                    ₹{theatre.standardPrice}
                                </td>

                                <td>
                                    ₹{theatre.premiumPrice}
                                </td>

                                <td>
                                    {theatre.showtimes.join(", ")}
                                </td>

                                <td>
                                    <div className="admin-table-actions">
                                        <button
                                            className="admin-edit-btn"
                                            onClick={() =>
                                                openEditForm(theatre)
                                            }
                                            title="Edit Theatre"
                                        >
                                            <FaEdit />
                                        </button>

                                        <button
                                            className="admin-delete-btn"
                                            onClick={() =>
                                                handleDelete(theatre)
                                            }
                                            title="Delete Theatre"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredTheatres.length === 0 && (
                            <tr>
                                <td colSpan="8">
                                    No theatres found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

export default ManageTheatres