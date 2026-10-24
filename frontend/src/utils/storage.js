export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch {
      return null
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      void 0
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch {
      void 0
    }
  }
}
