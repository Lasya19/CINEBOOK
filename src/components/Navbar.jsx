import { Link, useNavigate } from 'react-router-dom'
import {
    FaFilm,
    FaUserCircle,
    FaSignOutAlt,
    FaUserShield
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'

function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate("/")
    }

    return (
        <nav className="cine-navbar">
            <Link to="/" className="brand">
                <FaFilm /> CineBook
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>

                <Link to="/movies">Movies</Link>

                <Link to="/my-bookings">
                    My Bookings
                </Link>

                {user?.role === "admin" && (
                    <Link to="/admin">
                        Admin Dashboard
                    </Link>
                )}
            </div>

            <div className="nav-buttons">
                {user ? (
                    <>
                        <span className="nav-user">
                            <FaUserCircle />
                            Hi, {user.name.split(" ")[0]}
                        </span>

                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            <FaSignOutAlt /> Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link
                            to="/login"
                            className="login-btn"
                        >
                            <FaUserCircle /> Login
                        </Link>

                        <Link
                            to="/register"
                            className="register-btn"
                        >
                            Register
                        </Link>

                        <Link
                            to="/admin-login"
                            className="admin-login-link"
                        >
                            <FaUserShield /> Admin
                        </Link>
                    </>
                )}
            </div>
        </nav>
    )
}

export default Navbar