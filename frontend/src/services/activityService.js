import api from './api.js'

const activityService = {
  getAll: (params) => api.get('/activity', { params })
}

export default activityService
