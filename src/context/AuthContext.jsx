import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
        return fallback
    }
}

async function hashPassword(password, salt) {
    const encoder = new TextEncoder()

    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    )

    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: encoder.encode(salt),
            iterations: 600000,
            hash: "SHA-256"
        },
        key,
        256
    )

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("")
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() =>
        readStorage("cinebook_current_user", null)
    )

    function createSession(loggedInUser) {
        localStorage.setItem(
            "cinebook_current_user",
            JSON.stringify(loggedInUser)
        )

        setUser(loggedInUser)
    }

    async function register(name, email, password) {
        const users = readStorage("cinebook_users", [])

        email = email.trim().toLowerCase()

        if (
            email === "admin@cinebook.com" ||
            users.some(user => user.email === email)
        ) {
            return {
                success: false,
                message: "Email already registered or reserved."
            }
        }

        const salt = crypto.randomUUID()

        const newUser = {
            id: crypto.randomUUID(),
            name: name.trim(),
            email,
            salt,
            passwordHash: await hashPassword(password, salt),
            role: "user"
        }

        users.push(newUser)

        localStorage.setItem(
            "cinebook_users",
            JSON.stringify(users)
        )

        return {
            success: true,
            message: "Registration successful!"
        }
    }

    async function login(email, password) {
        const users = readStorage("cinebook_users", [])

        const existingUser = users.find(
            user => user.email === email.trim().toLowerCase()
        )

        if (!existingUser) {
            return {
                success: false,
                message: "Invalid email or password."
            }
        }

        const passwordHash = await hashPassword(
            password,
            existingUser.salt
        )

        if (passwordHash !== existingUser.passwordHash) {
            return {
                success: false,
                message: "Invalid email or password."
            }
        }

        createSession({
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
            role: "user"
        })

        return { success: true }
    }

    function adminLogin(email, password) {
        if (
            email.trim().toLowerCase() === "admin@cinebook.com" &&
            password === "Admin@123"
        ) {
            createSession({
                id: "cinebook-admin",
                name: "Administrator",
                email: "admin@cinebook.com",
                role: "admin"
            })

            return { success: true }
        }

        return {
            success: false,
            message: "Invalid administrator credentials."
        }
    }

    function logout() {
        localStorage.removeItem("cinebook_current_user")
        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                register,
                login,
                adminLogin,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}