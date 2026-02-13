
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check active sessions and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        // Listen for changes on auth state (logged in, signed out, etc.)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        return () => subscription.unsubscribe()
    }, [])

    const splitName = (fullName) => {
        const parts = fullName.split(' ')
        return {
            first_name: parts[0],
            last_name: parts.slice(1).join(' ') || ''
        }
    }

    const signUp = async (email, password, fullName) => {
        const { user, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        })

        if (error) throw error

        // Also insert into users table if not handled by trigger (safety)
        if (user) {
            const { first_name, last_name } = splitName(fullName)
            await supabase.from('users').upsert({
                id: user.id,
                email: email,
                first_name: first_name,
                last_name: last_name
            })
        }

        return user
    }

    const signIn = (email, password) => {
        return supabase.auth.signInWithPassword({ email, password })
    }

    const signOut = () => {
        return supabase.auth.signOut()
    }

    const value = {
        signUp,
        signIn,
        signOut,
        user,
        loading
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    )
}
