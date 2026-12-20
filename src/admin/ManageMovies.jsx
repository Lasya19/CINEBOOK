import { useState } from 'react'
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaTimes
} from 'react-icons/fa'
import { useMovies } from '../context/MovieContext'

const emptyMovie = {
    title: "",
    language: "",
    genre: "",
    rating: "",
    duration: "",
    certificate: "UA",
    poster: "",
    description: "",
    status: "Now Showing"
}

function ManageMovies() {
    const {
        movies,
        addMovie,
        editMovie,
        deleteMovie
    } = useMovies()

    const [search, setSearch] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState({ ...emptyMovie })
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const filteredMovies = movies.filter(movie =>
        movie.title.toLowerCase().includes(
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
        setForm({ ...emptyMovie })
        setShowForm(true)
        setError("")
        setMessage("")
    }

    function openEditForm(movie) {
        setEditingId(movie.id)
        setForm({ ...movie })
        setShowForm(true)
        setError("")
        setMessage("")
    }

    function closeForm() {
        setShowForm(false)
        setEditingId(null)
        setForm({ ...emptyMovie })
        setError("")
    }

    function handleSubmit(e) {
        e.preventDefault()
        setError("")
        setMessage("")

        if (
            !form.title.trim() ||
            !form.description.trim() ||
            !form.genre.trim() ||
            !form.language.trim() ||
            !form.duration.trim()
        ) {
            setError("Please fill in all required fields.")
            return
        }

        const movieData = {
            ...form,
            title: form.title.trim(),
            language: form.language.trim(),
            genre: form.genre.trim(),
            duration: form.duration.trim(),
            description: form.description.trim(),
            poster: form.poster.trim(),
            rating: Number(form.rating)
        }

        try {
            if (editingId !== null) {
                editMovie(editingId, movieData)
                setMessage("Movie updated successfully.")
            } else {
                addMovie(movieData)
                setMessage("Movie added successfully.")
            }

            closeForm()
        } catch {
            setError("Unable to save movie.")
        }
    }

    function handleDelete(movie) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${movie.title}?`
        )

        if (!confirmed) {
            return
        }

        setError("")
        setMessage("")

        try {
            const result = deleteMovie(movie.id)

            if (result.success) {
                setMessage("Movie deleted successfully.")
            } else {
                setError(result.message)
            }
        } catch {
            setError("Unable to delete movie.")
        }
    }

    return (
        <section className="manage-movies">
            <div className="admin-section-heading">
                <div>
                    <h2>Manage Movies</h2>

                    <p>
                        Add, edit and manage your movie collection.
                    </p>
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={openAddForm}
                >
                    <FaPlus /> Add Movie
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
                                ? "Edit Movie"
                                : "Add New Movie"}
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
                                <label>Movie Title</label>

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Language</label>

                                <select
                                    name="language"
                                    value={form.language}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Language
                                    </option>

                                    {[
                                        "Telugu",
                                        "Hindi",
                                        "English",
                                        "Tamil",
                                        "Malayalam",
                                        "Kannada"
                                    ].map(language => (
                                        <option key={language}>
                                            {language}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Genre</label>

                                <input
                                    name="genre"
                                    value={form.genre}
                                    onChange={handleChange}
                                    placeholder="Action, Comedy, Sci-Fi..."
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Rating (0–10)</label>

                                <input
                                    type="number"
                                    name="rating"
                                    min="0"
                                    max="10"
                                    step="0.1"
                                    value={form.rating}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Duration</label>

                                <input
                                    name="duration"
                                    value={form.duration}
                                    onChange={handleChange}
                                    placeholder="2h 30m"
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Certificate</label>

                                <select
                                    name="certificate"
                                    value={form.certificate}
                                    onChange={handleChange}
                                >
                                    <option>U</option>
                                    <option>UA</option>
                                    <option>A</option>
                                    <option>S</option>
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Movie Status</label>

                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option>Now Showing</option>
                                    <option>Coming Soon</option>
                                </select>
                            </div>

                            <div className="auth-field">
                                <label>Poster Image URL</label>

                                <input
                                    type="url"
                                    name="poster"
                                    value={form.poster}
                                    onChange={handleChange}
                                    placeholder="https://..."
                                    required
                                />
                            </div>
                        </div>

                        {form.poster && (
                            <img
                                src={form.poster}
                                alt="Poster preview"
                                className="admin-poster-preview"
                            />
                        )}

                        <div className="auth-field">
                            <label>Movie Description</label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                required
                            />
                        </div>

                        <div className="admin-form-actions">
                            <button
                                type="submit"
                                className="admin-primary-btn"
                            >
                                {editingId !== null
                                    ? "Update Movie"
                                    : "Save Movie"}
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
                    placeholder="Search movies..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Poster</th>
                            <th>Movie</th>
                            <th>Language</th>
                            <th>Genre</th>
                            <th>Rating</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredMovies.map(movie => (
                            <tr key={movie.id}>
                                <td>
                                    <img
                                        src={movie.poster}
                                        alt={movie.title}
                                        className="admin-table-poster"
                                    />
                                </td>

                                <td>
                                    <strong>{movie.title}</strong>
                                </td>

                                <td>{movie.language}</td>
                                <td>{movie.genre}</td>
                                <td>{movie.rating}/10</td>

                                <td>
                                    <span className={
                                        movie.status === "Now Showing"
                                            ? "status-confirmed"
                                            : "status-upcoming"
                                    }>
                                        {movie.status}
                                    </span>
                                </td>

                                <td>
                                    <div className="admin-table-actions">
                                        <button
                                            className="admin-edit-btn"
                                            onClick={() =>
                                                openEditForm(movie)
                                            }
                                            title="Edit Movie"
                                            aria-label={`Edit ${movie.title}`}
                                        >
                                            <FaEdit />
                                        </button>

                                        <button
                                            className="admin-delete-btn"
                                            onClick={() =>
                                                handleDelete(movie)
                                            }
                                            title="Delete Movie"
                                            aria-label={`Delete ${movie.title}`}
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredMovies.length === 0 && (
                            <tr>
                                <td colSpan="7">
                                    No movies found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

export default ManageMovies