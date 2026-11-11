export async function setupMockApiRoutes(context) {
  await context.route(/googleapis\.com|firebaseio\.com|firebaseinstallations|google-analytics/, (route) => {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({}),
    })
  })

  await context.route('**/api/**', async (route) => {
    const url = route.request().url()

    if (url.includes('/api/auth/me')) {
      const headers = route.request().headers()
      const authHeader = (headers['authorization'] || headers['Authorization'] || '').toLowerCase()
      let user = {
        id: 'usr-customer-1',
        email: 'customer@example.com',
        name: 'Rachel Green',
        role: 'CUSTOMER',
      }
      if (authHeader.includes('super-admin')) {
        user = {
          id: 'usr-super-admin-1',
          email: 'alex.morgan@globeslot.com',
          name: 'Alex Morgan',
          role: 'SUPER_ADMIN',
        }
      } else if (authHeader.includes('admin-token')) {
        user = {
          id: 'usr-admin-1',
          email: 'sarah.connor@globeslot.com',
          name: 'Sarah Connor',
          role: 'ADMIN',
          department: 'Platform Operations',
          permissions: [
            'Manage Tenants',
            'Platform Analytics',
            'System Monitoring',
            'Audit Logs Access',
            'Billing & Subscriptions',
            'Customer Support',
            'Manage Platform Users',
          ],
        }
      } else if (authHeader.includes('tenant-admin')) {
        user = {
          id: 'usr-tenant-1',
          email: 'clara@wellnesshealth.com',
          name: 'Dr. Clara Thorne',
          role: 'TENANT_ADMIN',
          businessName: 'Wellness Health Center',
        }
      } else if (authHeader.includes('staff')) {
        user = {
          id: 'usr-staff-1',
          email: 'sophie.martin@globeslot.com',
          name: 'Sophie Martin',
          role: 'STAFF',
          designation: 'Clinical Specialist',
        }
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            user,
          },
        }),
      })
    }

    if (url.includes('/super-admin/monitoring')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            systemHealth: 'HEALTHY',
            uptime: '99.98%',
            apiLatency: 35,
            databaseStatus: 'CONNECTED',
            errorRate: '0.02%',
            services: [
              { name: 'Gateway', status: 'HEALTHY', latency: 20 },
              { name: 'PostgreSQL Cluster', status: 'HEALTHY', latency: 12 },
              { name: 'Audit Ingest', status: 'HEALTHY', latency: 18 },
            ],
            recentAlerts: [],
          },
        }),
      })
    }

    if (url.includes('/super-admin/audit-logs')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            data: {
              logs: [
                {
                  activityId: 'ACT-LOAD-1',
                  actionPerformed: 'Tenant Provisioned',
                  activityType: 'CREATE',
                  module: 'Tenants',
                  userName: 'Alex Morgan',
                  userRole: 'SUPER_ADMIN',
                  tenant: 'Wellness Center',
                  dateTime: '2026-11-11 10:00 AM',
                  status: 'SUCCESS',
                },
                {
                  activityId: 'ACT-LOAD-2',
                  actionPerformed: 'Role Updated',
                  activityType: 'UPDATE',
                  module: 'Security',
                  userName: 'Sarah Connor',
                  userRole: 'ADMIN',
                  tenant: 'Apex Health',
                  dateTime: '2026-11-11 11:30 AM',
                  status: 'SUCCESS',
                },
              ],
              total: 2,
              totalPages: 1,
              stats: {
                totalEvents: 2,
                securityEvents: 1,
                systemOps: 1,
                authEvents: 0,
              },
            },
          },
        }),
      })
    }

    if (url.includes('/super-admin/support-tickets') || url.includes('/super-admin/support')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            tickets: [
              {
                id: 'TICK-LOAD-1',
                realId: 'TICK-LOAD-1',
                subject: 'DNS verification pending',
                tenant: 'Wellness Center',
                priority: 'High',
                status: 'Open',
                time: '15m ago',
                category: 'Technical',
                requester: 'Dr. Clara Thorne',
                assignedAgent: 'David Chen',
                message: 'Custom domain pending',
                responses: [],
              },
            ],
            total: 1,
            stats: {
              open: 1,
              inProgress: 0,
              resolvedToday: 0,
              avgResolutionHours: 1.5,
            },
            tenantOptions: [{ value: 'ALL', label: 'All Tenants' }],
            operatorOptions: [{ value: 'David Chen', label: 'David Chen', role: 'ADMIN' }],
          },
        }),
      })
    }

    if (url.includes('/admin/dashboard-overview')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            metrics: {
              totalTenants: 18,
              activeTenants: 16,
              totalUsers: 240,
              monthlyRevenue: 34500,
            },
            tenants: [
              {
                id: 't-load-1',
                name: 'Wellness Health Center',
                subdomain: 'wellness',
                plan: 'Enterprise',
                status: 'Active',
                userCount: 35,
              },
            ],
          },
        }),
      })
    }

    if (url.includes('/appointments')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            appointments: [
              {
                id: 'APP-LOAD-101',
                customerName: 'Marcus Vance',
                customerEmail: 'marcus@example.com',
                customer: {
                  name: 'Marcus Vance',
                  email: 'marcus@example.com',
                  initials: 'MV',
                },
                businessName: 'Wellness Health Center',
                serviceName: 'Comprehensive Checkup',
                service: 'Comprehensive Checkup',
                specialist: 'Sophie Martin',
                date: '2026-11-12',
                startTime: new Date().toISOString(),
                endTime: new Date().toISOString(),
                timeSlot: '10:00 AM',
                time: '10:00 AM',
                status: 'Confirmed',
                mode: 'In-Person',
                price: '₹1,200',
              },
            ],
            summary: {
              totalCount: 1,
              upcomingCount: 1,
              inProgressCount: 0,
              completedCount: 0,
              cancelledCount: 0,
            },
          },
        }),
      })
    }

    if (url.includes('/staff')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            staff: [
              {
                id: 'stf-load-1',
                name: 'Sophie Martin',
                fullName: 'Sophie Martin',
                email: 'sophie.martin@globeslot.com',
                role: 'Clinical Specialist',
                status: 'ACTIVE',
                services: [{ id: 'srv-1', name: 'Comprehensive Checkup' }],
              },
            ],
          },
        }),
      })
    }

    if (url.includes('/services') || url.includes('/service')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            services: [
              {
                id: 'srv-load-1',
                name: 'Dental Scaling & Radiography',
                category: 'Clinics',
                price: 1500,
                duration: 45,
              },
              {
                id: 'srv-load-2',
                name: 'Holistic Stress Therapy',
                category: 'Therapy & Wellness',
                price: 2000,
                duration: 60,
              },
            ],
          },
        }),
      })
    }

    if (url.includes('/branches') || url.includes('/branch')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            branches: [
              {
                id: 'br-load-1',
                name: 'Aura Wellness Studio',
                category: 'Clinics',
                address: '104 Boulevard West',
                city: 'Central City',
              },
            ],
          },
        }),
      })
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [] }),
    })
  })
}
