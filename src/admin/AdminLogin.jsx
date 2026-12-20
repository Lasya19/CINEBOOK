import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaUserShield, FaEye, FaEyeSlash } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'

function AdminLogin() {
    const { adminLogin } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")

    function handleSubmit(e) {
        e.preventDefault()
        setError("")

        try {
            const result = adminLogin(email, password)

            if (result.success) {
                navigate("/admin", { replace: true })
            } else {
                setError(result.message)
            }
        } catch {
            setError("Unable to login.")
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-card">
                <div className="auth-heading">
                    <FaUserShield />

                    <h2>CineBook Admin</h2>

                    <h3>Administrator Login</h3>

                    <p>Login to manage CineBook.</p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="admin-email">
                            Admin Email
                        </label>

                        <input
                            id="admin-email"
                            type="email"
                            value={email}
                            placeholder="Enter admin email"
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="admin-password">
                            Password
                        </label>

                        <div className="password-wrapper">
                            <input
                                id="admin-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                placeholder="Enter admin password"
                                onChange={e => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword
                                    ? <FaEyeSlash />
                                    : <FaEye />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                    >
                        Admin Login
                    </button>
                </form>

                <p className="auth-switch">
                    <Link to="/login">
                        Customer Login
                    </Link>
                </p>
            </div>
        </main>
    )
}

export default AdminLogin