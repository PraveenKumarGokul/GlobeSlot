function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()
}

function exampleAppointment(id, offsetHours, clientName, serviceName, staffName, status, staffId) {
  const startTime = hoursFromNow(offsetHours)
  const endTime = new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString()
  return { id, startTime, endTime, clientName, serviceName, staffName, status, staffId }
}

export const EXAMPLE_APPOINTMENTS = [
  exampleAppointment('demo-appt-001', -4, 'Aarav Mehta', 'Consultation', 'Asha Patel', 'COMPLETED', 'demo-staff-001'),
  exampleAppointment('demo-appt-002', -2, 'Maya Iyer', 'Haircut and styling', 'Rohan Shah', 'COMPLETED', 'demo-staff-002'),
  exampleAppointment('demo-appt-003', 1, 'Diya Nair', 'Skin treatment', 'Asha Patel', 'CONFIRMED', 'demo-staff-001'),
  exampleAppointment('demo-appt-004', 2, 'Kabir Rao', 'Follow-up visit', 'Neha Kapoor', 'PENDING', 'demo-staff-003'),
  exampleAppointment('demo-appt-005', 4, 'Ishita Das', 'Consultation', 'Rohan Shah', 'CONFIRMED', 'demo-staff-002'),
  exampleAppointment('demo-appt-006', 28, 'Arjun Menon', 'Haircut and styling', 'Neha Kapoor', 'CONFIRMED', 'demo-staff-003'),
  exampleAppointment('demo-appt-007', 51, 'Sara Khan', 'Skin treatment', 'Asha Patel', 'PENDING', 'demo-staff-001'),
  exampleAppointment('demo-appt-008', -27, 'Vikram Joshi', 'Follow-up visit', 'Rohan Shah', 'CANCELLED', 'demo-staff-002')
]

export const EXAMPLE_STAFF = [
  { id: 'demo-staff-001', displayName: 'Asha Patel', email: 'asha.patel@example.test', designation: 'Senior Specialist', role: 'Senior Specialist', isActive: true, services: [{ name: 'Consultation' }, { name: 'Skin treatment' }] },
  { id: 'demo-staff-002', displayName: 'Rohan Shah', email: 'rohan.shah@example.test', designation: 'Stylist', role: 'Stylist', isActive: true, services: [{ name: 'Haircut and styling' }, { name: 'Follow-up visit' }] },
  { id: 'demo-staff-003', displayName: 'Neha Kapoor', email: 'neha.kapoor@example.test', designation: 'Consultant', role: 'Consultant', isActive: true, services: [{ name: 'Follow-up visit' }, { name: 'Consultation' }] },
  { id: 'demo-staff-004', displayName: 'Dev Malhotra', email: 'dev.malhotra@example.test', designation: 'Assistant', role: 'Assistant', isActive: false, services: [{ name: 'Consultation' }] },
  { id: 'demo-staff-005', displayName: 'Meera Rao', email: 'meera.rao@example.test', designation: 'Coordinator', role: 'Coordinator', isActive: true, services: [] }
]


export const EXAMPLE_SERVICES = [
  { id: 'demo-service-001', name: 'Consultation', description: 'An initial consultation to understand needs and recommend a service plan.', durationMinutes: 30, pricePaise: 150000, isActive: true },
  { id: 'demo-service-002', name: 'Haircut and styling', description: 'A haircut finished with a professional style.', durationMinutes: 45, pricePaise: 120000, isActive: true },
  { id: 'demo-service-003', name: 'Skin treatment', description: 'A personalized skin treatment session.', durationMinutes: 60, pricePaise: 250000, isActive: true },
  { id: 'demo-service-004', name: 'Follow-up visit', description: 'A follow-up session to review progress and next steps.', durationMinutes: 20, pricePaise: 80000, isActive: true },
  { id: 'demo-service-005', name: 'Color and highlights', description: 'Color service with highlights and finishing.', durationMinutes: 90, pricePaise: 400000, isActive: false },
  { id: 'demo-service-006', name: 'Wellness package', description: 'A longer combined care and wellness session.', durationMinutes: 75, pricePaise: 320000, isActive: true }
]


export const EXAMPLE_BRANCHES = [
  { id: 'demo-branch-001', name: 'Central Care Studio', type: 'SALON', status: 'ACTIVE', timezone: 'Asia/Kolkata', phone: '+91 00000 00001', address: { street: '12 Residency Road', city: 'Bengaluru', state: 'Karnataka', postalCode: '560025', country: 'India' } },
  { id: 'demo-branch-002', name: 'Riverside Wellness Clinic', type: 'CLINIC', status: 'ACTIVE', timezone: 'Asia/Kolkata', phone: '+91 00000 00002', address: { street: '48 Koregaon Park Road', city: 'Pune', state: 'Maharashtra', postalCode: '411001', country: 'India' } },
  { id: 'demo-branch-003', name: 'Northgate Skin Clinic', type: 'CLINIC', status: 'ONBOARDING', timezone: 'Asia/Kolkata', phone: '+91 00000 00003', address: { street: '7 Jubilee Hills Road', city: 'Hyderabad', state: 'Telangana', postalCode: '500033', country: 'India' } },
  { id: 'demo-branch-004', name: 'Harbor Point Studio', type: 'SALON', status: 'SUSPENDED', timezone: 'Asia/Kolkata', phone: '+91 00000 00004', address: { street: '22 Bandra West', city: 'Mumbai', state: 'Maharashtra', postalCode: '400050', country: 'India' } }
]
