import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
    FaFilm,
    FaUsers,
    FaTicketAlt,
    FaRupeeSign,
    FaTachometerAlt,
    FaHome,
    FaSignOutAlt,
    FaBuilding,
    FaCalendarAlt
} from 'react-icons/fa'

import { useAuth } from '../context/AuthContext'
import { useMovies } from '../context/MovieContext'
import { useTheatres } from '../context/TheatreContext'
import { useScreenings } from '../context/ScreeningContext'

import { getBookings } from '../utils/bookingStorage'

import ManageMovies from './ManageMovies'
import ManageTheatres from './ManageTheatres'
import ManageScreenings from './ManageScreenings'
import ManageBookings from './ManageBookings'

function AdminDashboard() {
    const { logout } = useAuth()
    const { movies } = useMovies()
    const { theatres } = useTheatres()
    const { screenings } = useScreenings()

    const navigate = useNavigate()

    const [activePage, setActivePage] = useState("Dashboard")

    const bookings = getBookings()

    let users = []

    try {
        users = JSON.parse(
            localStorage.getItem("cinebook_users")
        ) || []
    } catch {
        users = []
    }

    const confirmedBookings = bookings.filter(
        booking => booking.status === "Confirmed"
    )

    const cancelledBookings = bookings.filter(
        booking => booking.status === "Cancelled"
    )

    const bookingValue = confirmedBookings.reduce(
        (total, booking) =>
            total + Number(booking.totalAmount),
        0
    )

    const stats = [
        {
            title: "Total Movies",
            value: movies.length,
            icon: <FaFilm />
        },
        {
            title: "Total Theatre Screens",
            value: theatres.length,
            icon: <FaBuilding />
        },
        {
            title: "Total Screenings",
            value: screenings.length,
            icon: <FaCalendarAlt />
        },
        {
            title: "Registered Customers",
            value: users.length,
            icon: <FaUsers />
        },
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: <FaTicketAlt />
        },
        {
            title: "Confirmed Booking Value",
            value: "₹" + bookingValue.toLocaleString("en-IN"),
            icon: <FaRupeeSign />
        }
    ]

    const menu = [
        {
            name: "Dashboard",
            label: "Dashboard",
            icon: <FaTachometerAlt />
        },
        {
            name: "Movies",
            label: "Manage Movies",
            icon: <FaFilm />
        },
        {
            name: "Theatres",
            label: "Manage Theatres",
            icon: <FaBuilding />
        },
        {
            name: "Screenings",
            label: "Manage Screenings",
            icon: <FaCalendarAlt />
        },
        {
            name: "Bookings",
            label: "Manage Bookings",
            icon: <FaTicketAlt />
        }
    ]

    function handleLogout() {
        logout()
        navigate("/")
    }

    return (
        <main className="admin-layout">
            <aside className="admin-sidebar">
                <h2>
                    <FaFilm /> CineBook
                </h2>

                <p>Administration Panel</p>

                {menu.map(item => (
                    <button
                        key={item.name}
                        className={
                            activePage === item.name
                                ? "admin-nav active-admin-nav"
                                : "admin-nav"
                        }
                        onClick={() =>
                            setActivePage(item.name)
                        }
                    >
                        {item.icon} {item.label}
                    </button>
                ))}

                <hr />

                <Link to="/" className="admin-nav">
                    <FaHome /> Customer Site
                </Link>

                <button
                    className="admin-nav"
                    onClick={handleLogout}
                >
                    <FaSignOutAlt /> Logout
                </button>
            </aside>

            <section className="admin-main">
                {activePage === "Dashboard" && (
                    <>
                        <h1>Dashboard Overview</h1>

                        <p>
                            Welcome to the CineBook admin panel.
                        </p>

                        <div className="admin-stats">
                            {stats.map(stat => (
                                <div
                                    className="admin-stat-card"
                                    key={stat.title}
                                >
                                    <div className="admin-stat-icon">
                                        {stat.icon}
                                    </div>

                                    <h2>{stat.value}</h2>

                                    <p>{stat.title}</p>
                                </div>
                            ))}
                        </div>

                        <div className="admin-overview-card">
                            <h3>Application Overview</h3>

                            <div className="admin-overview-row">
                                <span>Now Showing</span>

                                <strong>
                                    {movies.filter(
                                        movie =>
                                            movie.status === "Now Showing"
                                    ).length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Coming Soon</span>

                                <strong>
                                    {movies.filter(
                                        movie =>
                                            movie.status === "Coming Soon"
                                    ).length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Total Theatre Screens</span>

                                <strong>
                                    {theatres.length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Total Screenings</span>

                                <strong>
                                    {screenings.length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Registered Customers</span>

                                <strong>
                                    {users.length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Confirmed Bookings</span>

                                <strong>
                                    {confirmedBookings.length}
                                </strong>
                            </div>

                            <div className="admin-overview-row">
                                <span>Cancelled Bookings</span>

                                <strong>
                                    {cancelledBookings.length}
                                </strong>
                            </div>

                            <div className="admin-form-actions mt-4 flex-wrap">
                                {menu
                                    .filter(
                                        item =>
                                            item.name !== "Dashboard"
                                    )
                                    .map(item => (
                                        <button
                                            key={item.name}
                                            className="admin-secondary-btn"
                                            onClick={() =>
                                                setActivePage(item.name)
                                            }
                                        >
                                            {item.icon} {item.label}
                                        </button>
                                    ))}
                            </div>
                        </div>
                    </>
                )}

                {activePage === "Movies" && (
                    <ManageMovies />
                )}

                {activePage === "Theatres" && (
                    <ManageTheatres />
                )}

                {activePage === "Screenings" && (
                    <ManageScreenings />
                )}

                {activePage === "Bookings" && (
                    <ManageBookings />
                )}
            </section>
        </main>
    )
}

export default AdminDashboard