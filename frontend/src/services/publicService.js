import api from './api.js'

const publicService = {
  getPlans: () => api.get('/public/plans'),
}

export default publicService
