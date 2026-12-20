import { FaFilm } from 'react-icons/fa'

function Footer() {
    return (
        <footer className="cine-footer">
            <div className="footer-content">
                <div>
                    <h2><FaFilm /> CineBook</h2>
                    <p>Your gateway to the world of cinema.</p>
                </div>
            </div>

            <hr />

            <p className="copyright">
                © {new Date().getFullYear()} CineBook. All rights reserved.
            </p>
        </footer>
    )
}

export default Footer