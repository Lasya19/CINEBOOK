import { useState } from 'react'

import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaTimes
} from 'react-icons/fa'

import { useMovies } from '../context/MovieContext'
import { useTheatres } from '../context/TheatreContext'
import { useScreenings } from '../context/ScreeningContext'

import {
    getToday,
    formatTime,
    getStartTime,
    getDurationMinutes
} from '../utils/screeningUtils'

function ManageScreenings() {
    const { movies } = useMovies()
    const { theatres } = useTheatres()

    const {
        screenings,
        addScreening,
        editScreening,
        deleteScreening
    } = useScreenings()

    const emptyForm = {
        movieId: "",
        theatreId: "",
        date: getToday(),
        time: ""
    }

    const [form, setForm] = useState(emptyForm)
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [search, setSearch] = useState("")
    const [dateFilter, setDateFilter] = useState("")
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const availableMovies = movies.filter(
        movie => movie.status === "Now Showing"
    )

    const selectedMovie = movies.find(
        movie => movie.id === Number(form.movieId)
    )

    function getMovie(id) {
        return movies.find(
            movie => movie.id === id
        )
    }

    function getTheatre(id) {
        return theatres.find(
            theatre => theatre.id === id
        )
    }

    const filteredScreenings = screenings
        .filter(screening => {
            const movie = getMovie(screening.movieId)
            const theatre = getTheatre(screening.theatreId)

            const text = `${movie?.title || ""} ${theatre?.name || ""} ${theatre?.screen || ""}`

            return (
                text.toLowerCase().includes(
                    search.toLowerCase()
                ) &&
                (!dateFilter || screening.date === dateFilter)
            )
        })
        .sort((a, b) =>
            getStartTime(a.date, a.time) -
            getStartTime(b.date, b.time)
        )

    function handleChange(e) {
        const { name, value } = e.target

        setForm(previous => ({
            ...previous,
            [name]: value
        }))
    }

    function openAddForm() {
        setForm(emptyForm)
        setEditingId(null)
        setShowForm(true)
        setError("")
        setMessage("")
    }

    function openEditForm(screening) {
        setForm({
            movieId: String(screening.movieId),
            theatreId: String(screening.theatreId),
            date: screening.date,
            time: screening.time
        })

        setEditingId(screening.id)
        setShowForm(true)
        setError("")
        setMessage("")
    }

    function closeForm() {
        setShowForm(false)
        setEditingId(null)
        setForm(emptyForm)
        setError("")
    }

    function handleSubmit(e) {
        e.preventDefault()

        setError("")
        setMessage("")

        try {
            const result = editingId
                ? editScreening(editingId, form)
                : addScreening(form)

            if (result.success) {
                closeForm()
                setMessage(result.message)
            } else {
                setError(result.message)
            }
        } catch {
            setError("Unable to save screening.")
        }
    }

    function handleDelete(id) {
        if (!window.confirm("Delete this screening?")) {
            return
        }

        setError("")
        setMessage("")

        try {
            const result = deleteScreening(id)

            if (result.success) {
                setMessage(result.message)
            } else {
                setError(result.message)
            }
        } catch {
            setError("Unable to delete screening.")
        }
    }

    return (
        <section className="manage-screenings">
            <div className="admin-section-heading">
                <div>
                    <h2>Manage Screenings</h2>

                    <p>
                        Schedule movies in specific theatre screens.
                    </p>
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={openAddForm}
                >
                    <FaPlus /> Add Screening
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
                            {editingId
                                ? "Edit Screening"
                                : "Add Screening"}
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
                                <label>Select Movie</label>

                                <select
                                    name="movieId"
                                    value={form.movieId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Movie
                                    </option>

                                    {availableMovies.map(movie => (
                                        <option
                                            key={movie.id}
                                            value={movie.id}
                                        >
                                            {movie.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Select Theatre</label>

                                <select
                                    name="theatreId"
                                    value={form.theatreId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Theatre
                                    </option>

                                    {theatres.map(theatre => (
                                        <option
                                            key={theatre.id}
                                            value={theatre.id}
                                        >
                                            {theatre.name} - {theatre.screen}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Screening Date</label>

                                <input
                                    type="date"
                                    name="date"
                                    value={form.date}
                                    min={getToday()}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Screening Time</label>

                                <input
                                    type="time"
                                    name="time"
                                    value={form.time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {selectedMovie && (
                            <div className="alert alert-light">
                                <p className="mb-0">
                                    Movie Duration:{" "}
                                    {getDurationMinutes(
                                        selectedMovie.duration
                                    )}
                                    {" "}minutes
                                </p>
                            </div>
                        )}

                        <div className="admin-form-actions">
                            <button
                                type="submit"
                                className="admin-primary-btn"
                            >
                                {editingId
                                    ? "Update Screening"
                                    : "Save Screening"}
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

            <div className="d-flex flex-wrap gap-3 mb-4">
                <div className="admin-search">
                    <FaSearch />

                    <input
                        placeholder="Search movie or theatre..."
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                    />
                </div>

                <input
                    type="date"
                    className="form-control w-auto"
                    value={dateFilter}
                    onChange={e =>
                        setDateFilter(e.target.value)
                    }
                />

                <button
                    className="admin-secondary-btn"
                    onClick={() => {
                        setSearch("")
                        setDateFilter("")
                    }}
                >
                    Reset
                </button>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Movie</th>
                            <th>Theatre</th>
                            <th>Screen</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Duration</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredScreenings.map(screening => {
                            const movie = getMovie(
                                screening.movieId
                            )

                            const theatre = getTheatre(
                                screening.theatreId
                            )

                            const upcoming = getStartTime(
                                screening.date,
                                screening.time
                            ) > Date.now()

                            return (
                                <tr key={screening.id}>
                                    <td>
                                        <strong>
                                            {movie?.title}
                                        </strong>
                                    </td>

                                    <td>{theatre?.name}</td>

                                    <td>{theatre?.screen}</td>

                                    <td>{screening.date}</td>

                                    <td>
                                        {formatTime(screening.time)}
                                    </td>

                                    <td>
                                        {screening.durationMinutes} min
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                upcoming
                                                    ? "status-confirmed"
                                                    : "status-upcoming"
                                            }
                                        >
                                            {upcoming
                                                ? "Upcoming"
                                                : "Started / Past"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="admin-table-actions">
                                            <button
                                                className="admin-edit-btn"
                                                onClick={() =>
                                                    openEditForm(screening)
                                                }
                                                title="Edit Screening"
                                            >
                                                <FaEdit />
                                            </button>

                                            <button
                                                className="admin-delete-btn"
                                                onClick={() =>
                                                    handleDelete(screening.id)
                                                }
                                                title="Delete Screening"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}

                        {filteredScreenings.length === 0 && (
                            <tr>
                                <td colSpan="8">
                                    No screenings found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

export default ManageScreenings