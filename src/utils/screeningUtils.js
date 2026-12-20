export function normalizeDate(value) {
    if (!value) return ""

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return ""

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
}

export function getToday() {
    return normalizeDate(new Date())
}

export function getNextDates(count = 7) {
    return Array.from({ length: count }, (_, index) => {
        const date = new Date()

        date.setDate(date.getDate() + index)

        return {
            value: normalizeDate(date),

            day: date.toLocaleDateString("en-IN", {
                weekday: "short"
            }),

            date: date.getDate(),

            month: date.toLocaleDateString("en-IN", {
                month: "short"
            })
        }
    })
}

export function normalizeTime(value) {
    if (!value) return ""

    const time = value.trim().toUpperCase()

    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return time
    }

    const match = time.match(
        /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/
    )

    if (!match) return ""

    let hours = Number(match[1])

    if (match[3] === "AM" && hours === 12) {
        hours = 0
    }

    if (match[3] === "PM" && hours !== 12) {
        hours += 12
    }

    return `${String(hours).padStart(2, "0")}:${match[2]}`
}

export function formatTime(value) {
    const normalized = normalizeTime(value)

    if (!normalized) return value

    const [hours, minutes] = normalized.split(":").map(Number)

    const period = hours >= 12 ? "PM" : "AM"

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`
}

export function getDurationMinutes(duration) {
    const text = String(duration).toLowerCase()

    const hours = text.match(/(\d+)\s*h/)
    const minutes = text.match(/(\d+)\s*m/)

    if (hours || minutes) {
        return (
            (hours ? Number(hours[1]) * 60 : 0) +
            (minutes ? Number(minutes[1]) : 0)
        )
    }

    if (/^\d+$/.test(text.trim())) {
        return Number(text)
    }

    return 0
}

export function getStartTime(date, time) {
    const normalizedDate = normalizeDate(date)
    const normalizedTime = normalizeTime(time)

    if (!normalizedDate || !normalizedTime) {
        return NaN
    }

    return new Date(
        `${normalizedDate}T${normalizedTime}:00`
    ).getTime()
}

export function getEndTime(screening) {
    return getStartTime(
        screening.date,
        screening.time
    ) + screening.durationMinutes * 60000
}

export function screeningsOverlap(first, second) {
    if (first.theatreId !== second.theatreId) {
        return false
    }

    const firstStart = getStartTime(
        first.date,
        first.time
    )

    const secondStart = getStartTime(
        second.date,
        second.time
    )

    return (
        firstStart < getEndTime(second) &&
        secondStart < getEndTime(first)
    )
}