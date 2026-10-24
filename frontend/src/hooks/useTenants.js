import { useState } from 'react'

export function useTenants() {
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(false)

  return { tenants, setTenants, loading, setLoading }
}

export default useTenants
