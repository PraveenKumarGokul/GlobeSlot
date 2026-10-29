import { useState } from 'react'

export function useAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  return { appointments, setAppointments, loading, setLoading }
}

export default useAppointments
