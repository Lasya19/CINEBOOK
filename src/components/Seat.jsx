function Seat({ seat, booked, selected, premium, onSelect }) {
    let seatClass = "cinema-seat"

    if (premium) {
        seatClass += " premium-seat"
    }

    if (selected) {
        seatClass += " selected-seat"
    }

    if (booked) {
        seatClass += " booked-seat"
    }

    return (
        <button
            className={seatClass}
            disabled={booked}
            onClick={() => onSelect(seat)}
            aria-label={`Seat ${seat}`}
            aria-pressed={selected}
            title={`Seat ${seat}`}
        >
            {seat.slice(1)}
        </button>
    )
}

export default Seat