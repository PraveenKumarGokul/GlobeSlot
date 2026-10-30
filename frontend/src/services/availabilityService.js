import api from "./api.js";

const availabilityService = {
  getAll: () => api.get("/availability"),
  save: (schedules) => api.put("/availability", { schedules }),
  getTimeOff: () => api.get("/availability/time-off"),
  addTimeOff: (entry) => api.post("/availability/time-off", entry),
  cancelTimeOff: (id) => api.post(`/availability/time-off/${id}/cancel`),
};

export default availabilityService;
