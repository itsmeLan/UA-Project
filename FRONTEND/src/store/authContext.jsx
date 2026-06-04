import { createContext, useContext, useEffect, useState } from 'react'
import { login as apiLogin, getMe } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('ua_token') || '')
  const [loading, setLoading] = useState(!!token)

  useEffect(() => {
    async function fetchMe() {
      if (!token) return
      try {
        const me = await getMe()
        setUser(me)
      } catch {
        setToken('')
        localStorage.removeItem('ua_token')
      } finally {
        setLoading(false)
      }
    }
    fetchMe()
  }, [token])

  // Apply theme when user preferences change
  useEffect(() => {
    const defaultTheme = 'theme-bw';
    const themes = [
      'theme-bw',
      'theme-midnight',
      'theme-crimson',
      'theme-navy',
      'theme-forest',
      'theme-cyber'
    ];
    
    // Remove all possible theme classes
    document.body.classList.remove(...themes);
    
    // Add the selected theme or default
    const selectedTheme = user?.preferences?.theme || defaultTheme;
    document.body.classList.add(selectedTheme);
  }, [user?.preferences?.theme]);

  const handleLogin = async (email, password) => {
    const { token: newToken, user: loggedInUser } = await apiLogin(email, password)
    setToken(newToken)
    localStorage.setItem('ua_token', newToken)
    setUser(loggedInUser)
  }

  const logout = () => {
    setUser(null)
    setToken('')
    localStorage.removeItem('ua_token')
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        login: handleLogin,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider')
  }
  return ctx
}


