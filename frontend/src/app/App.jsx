import { useEffect, useState } from 'react'
import '../App.css'
import AppProviders from './providers.jsx'
import AppRouter from './router.jsx'
import { api } from '../lib/utils.js'

export default function App() {
  const [backendHealth, setBackendHealth] = useState(null)

  useEffect(() => {
    let isMounted = true
    const checkHealth = () => {
      api.health
        .check()
        .then((res) => {
          if (isMounted) setBackendHealth(res.data.status)
        })
        .catch(() => {
          if (isMounted) setBackendHealth('offline')
        })
    }
    checkHealth()
    const timer = setInterval(checkHealth, 15000)
    return () => {
      isMounted = false
      clearInterval(timer)
    }
  }, [])

  return (
    <AppProviders>
      <AppRouter serverHealth={backendHealth} />
    </AppProviders>
  )
}
