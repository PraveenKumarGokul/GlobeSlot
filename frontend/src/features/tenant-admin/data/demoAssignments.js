import { EXAMPLE_APPOINTMENTS, EXAMPLE_SERVICES, EXAMPLE_STAFF } from './exampleData.js'

const STAFF_SERVICES_KEY = 'tenant-admin-demo-staff-services-v1'
const APPOINTMENT_STAFF_KEY = 'tenant-admin-demo-appointment-staff-v1'
const SERVICES_STATUS_KEY = 'tenant-admin-demo-services-status-v1'

function readStorage(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function serviceIdsForNames(names = []) {
  return names
    .map((name) => EXAMPLE_SERVICES.find((service) => service.name === name)?.id)
    .filter(Boolean)
}

export function getDemoStaffAssignments() {
  const saved = readStorage(STAFF_SERVICES_KEY)
  return Object.fromEntries(EXAMPLE_STAFF.map((member) => [
    member.id,
    Array.isArray(saved[member.id])
      ? saved[member.id]
      : serviceIdsForNames((member.services || []).map((service) => service.name)),
  ]))
}

export function saveDemoStaffAssignments(staffId, serviceIds) {
  const assignments = getDemoStaffAssignments()
  assignments[staffId] = serviceIds
  window.localStorage.setItem(STAFF_SERVICES_KEY, JSON.stringify(assignments))
  return assignments
}

export function getDemoAppointmentAssignments() {
  const saved = readStorage(APPOINTMENT_STAFF_KEY)
  return Object.fromEntries(EXAMPLE_APPOINTMENTS.map((appointment) => [
    appointment.id,
    saved[appointment.id] || appointment.staffId,
  ]))
}

export function saveDemoAppointmentAssignment(appointmentId, staffId) {
  const assignments = getDemoAppointmentAssignments()
  assignments[appointmentId] = staffId
  window.localStorage.setItem(APPOINTMENT_STAFF_KEY, JSON.stringify(assignments))
  return assignments
}

export function staffForService(serviceName, assignments = getDemoStaffAssignments()) {
  const service = EXAMPLE_SERVICES.find((item) => item.name === serviceName)
  if (!service) return []
  return EXAMPLE_STAFF.filter((member) =>
    member.isActive && (assignments[member.id] || []).includes(service.id),
  )
}

export function getDemoServices() {
  const saved = readStorage(SERVICES_STATUS_KEY)
  return EXAMPLE_SERVICES.map((service) => ({
    ...service,
    isActive: typeof saved[service.id] === 'boolean' ? saved[service.id] : service.isActive
  }))
}

export function saveDemoServiceStatus(serviceId, isActive) {
  const saved = readStorage(SERVICES_STATUS_KEY)
  saved[serviceId] = isActive
  window.localStorage.setItem(SERVICES_STATUS_KEY, JSON.stringify(saved))
  return getDemoServices()
}
