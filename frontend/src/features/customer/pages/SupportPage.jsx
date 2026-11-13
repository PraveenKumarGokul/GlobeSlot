import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LifeBuoy,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Headphones,
  Mail,
  Phone,
  MessageSquare,
  FileText,
  Plus,
  RotateCw,
  Paperclip,
  Send,
  Calendar,
  CreditCard,
  Settings,
  Building2,
  AlertTriangle
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import { ticketService } from '../../../services/authService.js'

const HELP_CATEGORIES = [
  { id: 'all', label: 'All Topics', icon: HelpCircle, count: 8 },
  { id: 'bookings', label: 'Bookings & Rescheduling', icon: Calendar, count: 2 },
  { id: 'payments', label: 'Payments & Refunds', icon: CreditCard, count: 2 },
  { id: 'services', label: 'Services & Providers', icon: Building2, count: 2 },
  { id: 'account', label: 'Account & Security', icon: Settings, count: 2 }
]

const DEFAULT_FAQS = [
  {
    category: 'bookings',
    question: 'How do I cancel or reschedule an appointment?',
    answer: 'Navigate to "My Bookings" in your dashboard, find the appointment you wish to change, and click "Reschedule" or "Cancel". Free cancellations are allowed up to 2 hours before the scheduled time.'
  },
  {
    category: 'bookings',
    question: 'What happens if a provider is late or does not show up?',
    answer: 'If your provider has not arrived within 15 minutes of the scheduled time, you can contact them directly via the booking details or reach out to our emergency support. You are eligible for a 100% refund or free reschedule.'
  },
  {
    category: 'payments',
    question: 'When will I receive my refund for a cancelled service?',
    answer: 'Refunds are automatically processed to your original payment method within 3 to 5 business days, depending on your bank or card issuer.'
  },
  {
    category: 'payments',
    question: 'What payment methods are supported on GlobeSlot?',
    answer: 'We accept all major credit and debit cards (Visa, MasterCard, Amex), UPI, net banking, and GlobeSlot Wallet balance.'
  },
  {
    category: 'services',
    question: 'How do I know if a service provider is verified?',
    answer: 'All providers with a blue checkmark badge next to their business name have completed our multi-step verification process, including identity checks, background checks, and license verification.'
  },
  {
    category: 'services',
    question: 'Can I request a custom service that is not listed?',
    answer: 'Yes! Contact the provider directly through their store page or use the "Request Custom Service" option when viewing their service catalog.'
  },
  {
    category: 'account',
    question: 'How do I change my account email or phone number?',
    answer: 'Go to "Account Settings", edit your personal details, and verify the new contact information via the one-time code sent to your updated address.'
  },
  {
    category: 'account',
    question: 'Is my personal and payment data secure?',
    answer: 'Yes. We use industry-standard 256-bit SSL encryption, and your payment details are tokenized through RBI and PCI-DSS-compliant gateways. We never store raw card numbers.'
  }
]

const DEFAULT_TICKETS = [
  {
    id: 'TICK-8041',
    subject: 'Refund request for cancelled appointment #BK-2024-0012',
    category: 'Billing',
    priority: 'High',
    status: 'In Progress',
    createdAt: '2025-01-14T10:30:00Z',
    lastUpdated: '2025-01-14T14:15:00Z',
    messages: [
      {
        sender: 'user',
        text: 'I cancelled my appointment two days ago but have not seen the refund in my statement yet.',
        timestamp: '2025-01-14T10:30:00Z'
      },
      {
        sender: 'support',
        text: 'Hello! We have reviewed your request. The refund of ₹850 was initiated on Jan 13 and should reflect within 2 business days.',
        timestamp: '2025-01-14T14:15:00Z'
      }
    ]
  },
  {
    id: 'TICK-7918',
    subject: 'Cannot update primary phone number in account settings',
    category: 'Account',
    priority: 'Medium',
    status: 'Resolved',
    createdAt: '2025-01-08T09:00:00Z',
    lastUpdated: '2025-01-09T11:45:00Z',
    messages: [
      {
        sender: 'user',
        text: 'The OTP does not arrive when I try to update my phone number to +91 98765 43210.',
        timestamp: '2025-01-08T09:00:00Z'
      },
      {
        sender: 'support',
        text: 'This was due to a temporary SMS gateway downtime. We have tested your carrier and the issue is now resolved. Please try again.',
        timestamp: '2025-01-09T11:45:00Z'
      }
    ]
  }
]

export default function SupportPage() {
  const [tickets, setTickets] = useState([])
  const [isTicketsLoading, setIsTicketsLoading] = useState(false)
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false)
  const [ticketReplyText, setTicketReplyText] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)

  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false)
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketCategory, setTicketCategory] = useState('General')
  const [ticketPriority, setTicketPriority] = useState('Medium')
  const [ticketMessage, setTicketMessage] = useState('')
  const [ticketAttachmentName, setTicketAttachmentName] = useState('')
  const [selectedTicketForView, setSelectedTicketForView] = useState(null)

  const [openFaqIndex, setOpenFaqIndex] = useState(null)
  const [supportSearch, setSupportSearch] = useState('')
  const [ticketStatusFilter, setTicketStatusFilter] = useState('all')

  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false)
  const [liveChatMessages, setLiveChatMessages] = useState([
    { sender: 'bot', text: 'Hi there! 👋 How can our support team help you today?', time: 'Just now' }
  ])
  const [liveChatInput, setLiveChatInput] = useState('')

  const loadTickets = async () => {
    setIsTicketsLoading(true)
    try {
      const res = await ticketService.getTickets()
      if (res?.data?.tickets && Array.isArray(res.data.tickets) && res.data.tickets.length > 0) {
        setTickets(res.data.tickets)
      } else {
        const local = localStorage.getItem('globeslot_customer_tickets')
        if (local) {
          try {
            setTickets(JSON.parse(local))
          } catch {
            setTickets(DEFAULT_TICKETS)
          }
        } else {
          setTickets(DEFAULT_TICKETS)
        }
      }
    } catch {
      const local = localStorage.getItem('globeslot_customer_tickets')
      if (local) {
        try {
          setTickets(JSON.parse(local))
        } catch {
          setTickets(DEFAULT_TICKETS)
        }
      } else {
        setTickets(DEFAULT_TICKETS)
      }
    } finally {
      setIsTicketsLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
  }, [])

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    if (!ticketSubject.trim() || !ticketMessage.trim()) return

    setIsSubmittingTicket(true)
    const newTicketData = {
      subject: ticketSubject.trim(),
      category: ticketCategory,
      priority: ticketPriority,
      message: ticketMessage.trim(),
      attachment: ticketAttachmentName || null
    }

    try {
      const res = await ticketService.createTicket(newTicketData)
      if (res?.data?.ticket) {
        setTickets(prev => [res.data.ticket, ...prev])
      } else {
        const mockNew = {
          id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
          subject: newTicketData.subject,
          category: newTicketData.category,
          priority: newTicketData.priority,
          status: 'Open',
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          messages: [
            {
              sender: 'user',
              text: newTicketData.message,
              timestamp: new Date().toISOString()
            }
          ]
        }
        setTickets(prev => {
          const updated = [mockNew, ...prev]
          try {
            localStorage.setItem('globeslot_customer_tickets', JSON.stringify(updated))
          } catch {
            // ignore
          }
          return updated
        })
      }
      setIsTicketModalOpen(false)
      setTicketSubject('')
      setTicketCategory('General')
      setTicketPriority('Medium')
      setTicketMessage('')
      setTicketAttachmentName('')
    } catch {
      const fallbackTicket = {
        id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
        subject: newTicketData.subject,
        category: newTicketData.category,
        priority: newTicketData.priority,
        status: 'Open',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        messages: [
          {
            sender: 'user',
            text: newTicketData.message,
            timestamp: new Date().toISOString()
          }
        ]
      }
      setTickets(prev => {
        const updated = [fallbackTicket, ...prev]
        try {
          localStorage.setItem('globeslot_customer_tickets', JSON.stringify(updated))
        } catch {
          // ignore
        }
        return updated
      })
      setIsTicketModalOpen(false)
      setTicketSubject('')
      setTicketCategory('General')
      setTicketPriority('Medium')
      setTicketMessage('')
      setTicketAttachmentName('')
    } finally {
      setIsSubmittingTicket(false)
    }
  }

  const handleSendTicketReply = async (ticketId) => {
    if (!ticketReplyText.trim()) return

    setIsSubmittingReply(true)
    const replyPayload = { text: ticketReplyText.trim() }

    try {
      const res = await ticketService.replyTicket(ticketId, replyPayload)
      const newMsg = res?.data?.message || {
        sender: 'user',
        text: replyPayload.text,
        timestamp: new Date().toISOString()
      }

      setTickets(prev => {
        const next = prev.map(t => {
          if (t.id === ticketId) {
            return {
              ...t,
              lastUpdated: new Date().toISOString(),
              messages: [...(t.messages || []), newMsg]
            }
          }
          return t
        })
        try {
          localStorage.setItem('globeslot_customer_tickets', JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })

      if (selectedTicketForView && selectedTicketForView.id === ticketId) {
        setSelectedTicketForView(prev => ({
          ...prev,
          lastUpdated: new Date().toISOString(),
          messages: [...(prev.messages || []), newMsg]
        }))
      }
      setTicketReplyText('')
    } catch {
      const localMsg = {
        sender: 'user',
        text: replyPayload.text,
        timestamp: new Date().toISOString()
      }
      setTickets(prev => {
        const next = prev.map(t => {
          if (t.id === ticketId) {
            return {
              ...t,
              lastUpdated: new Date().toISOString(),
              messages: [...(t.messages || []), localMsg]
            }
          }
          return t
        })
        try {
          localStorage.setItem('globeslot_customer_tickets', JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
      if (selectedTicketForView && selectedTicketForView.id === ticketId) {
        setSelectedTicketForView(prev => ({
          ...prev,
          lastUpdated: new Date().toISOString(),
          messages: [...(prev.messages || []), localMsg]
        }))
      }
      setTicketReplyText('')
    } finally {
      setIsSubmittingReply(false)
    }
  }

  const handleSendLiveChatMessage = (e) => {
    e.preventDefault()
    if (!liveChatInput.trim()) return

    const userMsg = {
      sender: 'user',
      text: liveChatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setLiveChatMessages(prev => [...prev, userMsg])
    setLiveChatInput('')

    setTimeout(() => {
      setLiveChatMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: 'Thank you for reaching out! A GlobeSlot support specialist has been notified and will join shortly. Average response time is under 5 minutes.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ])
    }, 1200)
  }

  const filteredFaqs = DEFAULT_FAQS.filter(faq => {
    const matchesSearch = !supportSearch.trim() ||
      faq.question.toLowerCase().includes(supportSearch.toLowerCase()) ||
      faq.answer.toLowerCase().includes(supportSearch.toLowerCase())
    return matchesSearch
  })

  const filteredTickets = tickets.filter(ticket => {
    if (ticketStatusFilter === 'all') return true
    return (ticket.status || '').toLowerCase() === ticketStatusFilter.toLowerCase()
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        subtitle="Find answers to common questions or reach out to our support team."
      />

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-6 md:p-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary border border-primary/30 mb-3">
            <LifeBuoy className="w-3.5 h-3.5" /> 24/7 Dedicated Support
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-base-content tracking-tight">
            How can we help you today?
          </h2>
          <p className="text-base-content/70 text-sm mt-1 mb-5">
            Search our knowledge base or browse frequently asked questions below.
          </p>

          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              type="text"
              value={supportSearch}
              onChange={(e) => setSupportSearch(e.target.value)}
              placeholder="Search help articles, refunds, bookings, account queries..."
              className="w-full pl-11 pr-10 py-3 bg-base-100 border border-base-200 rounded-xl text-sm focus:outline-none focus:border-primary shadow-sm"
            />
            {supportSearch && (
              <button
                type="button"
                onClick={() => setSupportSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-base text-base-content">Frequently Asked Questions</h3>
            <p className="text-xs text-base-content/60">
              Showing {filteredFaqs.length} relevant questions
            </p>
          </div>
          {supportSearch && (
            <button
              type="button"
              onClick={() => setSupportSearch('')}
              className="text-xs text-primary hover:underline font-medium"
            >
              Reset Search
            </button>
          )}
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="py-12 text-center text-base-content/60">
            <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No matching questions found</p>
            <p className="text-xs text-base-content/50 mt-1">Try adjusting your search terms or submit a support ticket below.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index
              return (
                <div
                  key={index}
                  className="border border-base-200 rounded-xl overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-base-200/40 transition gap-3"
                  >
                    <span className="font-medium text-sm text-base-content">{faq.question}</span>
                    <span className="text-base-content/50 shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-base-content/75 leading-relaxed bg-base-200/20 border-t border-base-200">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3">
              <Headphones className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-base-content">Customer Helpline</h4>
            <p className="text-xs text-base-content/60 mt-1 leading-relaxed">
              Speak directly with an agent for urgent booking and service assistance.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-base-200">
            <a
              href="tel:18001234567"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" /> 1800-123-4567 (Toll Free)
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-base-content">Email Support</h4>
            <p className="text-xs text-base-content/60 mt-1 leading-relaxed">
              Send us queries regarding refunds, receipts, invoices, and privacy concerns.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-base-200">
            <a
              href="mailto:support@globeslot.com"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
            >
              <Mail className="w-3.5 h-3.5" /> support@globeslot.com
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-base-content">Live Chat</h4>
            <p className="text-xs text-base-content/60 mt-1 leading-relaxed">
              Instant AI and agent assistance directly within your dashboard.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-base-200">
            <button
              type="button"
              onClick={() => setIsLiveChatOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Start Live Chat Now
            </button>
          </div>
        </div>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-base text-base-content flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Your Support Tickets
            </h3>
            <p className="text-xs text-base-content/60 mt-0.5">
              Track resolution status or view response history for raised tickets.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemedSelect
              value={ticketStatusFilter}
              onChange={(val) => setTicketStatusFilter(val)}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'open', label: 'Open' },
                { value: 'in progress', label: 'In Progress' },
                { value: 'resolved', label: 'Resolved' },
                { value: 'closed', label: 'Closed' }
              ]}
              className="text-xs w-36"
            />
            <button
              type="button"
              onClick={loadTickets}
              disabled={isTicketsLoading}
              title="Refresh tickets"
              className="p-2 border border-base-200 rounded-lg hover:bg-base-200 text-base-content/70 transition disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isTicketsLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsTicketModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary-focus transition shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> New Ticket
            </button>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="py-12 text-center text-base-content/60">
            <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No support tickets found</p>
            <p className="text-xs text-base-content/50 mt-1">Have an issue? Click "New Ticket" to contact our help desk.</p>
          </div>
        ) : (
          <div className="divide-y divide-base-200">
            {filteredTickets.map(ticket => {
              const statusStyles = {
                open: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
                'in progress': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
                resolved: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
                closed: 'bg-base-300 text-base-content/60 border-base-content/20'
              }
              const currentStatusStyle = statusStyles[(ticket.status || 'open').toLowerCase()] || statusStyles.open

              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketForView(ticket)}
                  className="p-4 sm:p-5 hover:bg-base-200/40 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-primary">{ticket.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${currentStatusStyle}`}>
                        {ticket.status}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-base-200 text-base-content/70">
                        {ticket.category}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${
                        ticket.priority === 'High' ? 'bg-red-500/10 text-red-600' : 'bg-base-200 text-base-content/60'
                      }`}>
                        {ticket.priority} Priority
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-base-content line-clamp-1">
                      {ticket.subject}
                    </h4>
                    <p className="text-xs text-base-content/50">
                      Created on {new Date(ticket.createdAt).toLocaleDateString()} • Last activity {new Date(ticket.lastUpdated).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="text-xs text-primary font-semibold hover:underline">
                      View Thread &rarr;
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-base-100 rounded-2xl max-w-lg w-full p-6 shadow-xl border border-base-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsTicketModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-base-content/50 hover:bg-base-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-base-content mb-1">Create Support Ticket</h3>
            <p className="text-xs text-base-content/60 mb-4">
              Our team typically responds within 4 to 12 hours.
            </p>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-base-content mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Brief summary of the issue (e.g., Refund status for Booking #102)"
                  className="w-full px-3 py-2 text-sm bg-base-100 border border-base-300 rounded-lg focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-base-content mb-1">
                    Category
                  </label>
                  <ThemedSelect
                    value={ticketCategory}
                    onChange={(val) => setTicketCategory(val)}
                    options={[
                      { value: 'General', label: 'General Inquiry' },
                      { value: 'Billing', label: 'Billing & Refunds' },
                      { value: 'Bookings', label: 'Bookings & Reschedules' },
                      { value: 'Account', label: 'Account & Security' },
                      { value: 'Technical', label: 'App / Website Issue' }
                    ]}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-base-content mb-1">
                    Priority
                  </label>
                  <ThemedSelect
                    value={ticketPriority}
                    onChange={(val) => setTicketPriority(val)}
                    options={[
                      { value: 'Low', label: 'Low (General question)' },
                      { value: 'Medium', label: 'Medium (Standard request)' },
                      { value: 'High', label: 'High (Urgent issue/payment)' }
                    ]}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-base-content mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Provide all relevant details, booking IDs, screenshots, or error messages..."
                  className="w-full px-3 py-2 text-sm bg-base-100 border border-base-300 rounded-lg focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-base-content mb-1">
                  Attachment (Optional)
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-3 py-2 border border-dashed border-base-300 rounded-lg hover:border-primary transition text-xs flex items-center gap-1.5 text-base-content/70">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{ticketAttachmentName || 'Choose file (JPG, PNG, PDF up to 5MB)'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setTicketAttachmentName(e.target.files[0].name)
                        }
                      }}
                    />
                  </label>
                  {ticketAttachmentName && (
                    <button
                      type="button"
                      onClick={() => setTicketAttachmentName('')}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-base-200">
                <button
                  type="button"
                  onClick={() => setIsTicketModalOpen(false)}
                  className="px-4 py-2 border border-base-300 rounded-lg text-xs font-medium text-base-content hover:bg-base-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTicket}
                  className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary-focus transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSubmittingTicket ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" /> Submitting...
                    </>
                  ) : (
                    'Submit Ticket'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTicketForView && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-base-100 rounded-2xl max-w-xl w-full p-6 shadow-xl border border-base-200 relative max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setSelectedTicketForView(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-base-content/50 hover:bg-base-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-base-200 pb-4 mb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-primary">{selectedTicketForView.id}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
                  {selectedTicketForView.status}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-base-200 text-base-content/70">
                  {selectedTicketForView.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-base-content">
                {selectedTicketForView.subject}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs mb-4">
              {(selectedTicketForView.messages || []).map((msg, idx) => {
                const isUser = msg.sender === 'user'
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl max-w-[85%] ${
                      isUser
                        ? 'ml-auto bg-primary text-white rounded-br-none'
                        : 'mr-auto bg-base-200 text-base-content rounded-bl-none'
                    }`}
                  >
                    <p className="text-[10px] opacity-70 mb-1 font-semibold">
                      {isUser ? 'You' : 'GlobeSlot Support Representative'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  </div>
                )
              })}
            </div>

            <div className="pt-3 border-t border-base-200">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={ticketReplyText}
                  onChange={(e) => setTicketReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSendTicketReply(selectedTicketForView.id)
                    }
                  }}
                  placeholder="Type a reply to our support team..."
                  className="flex-1 px-3 py-2 text-xs bg-base-100 border border-base-300 rounded-lg focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => handleSendTicketReply(selectedTicketForView.id)}
                  disabled={isSubmittingReply || !ticketReplyText.trim()}
                  className="px-3 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary-focus transition disabled:opacity-50 flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLiveChatOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[90vw] bg-base-100 rounded-2xl shadow-2xl border border-base-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="bg-primary text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                  GS
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-primary absolute -bottom-0.5 -right-0.5"></span>
              </div>
              <div>
                <h4 className="text-xs font-bold leading-tight">GlobeSlot Instant Support</h4>
                <p className="text-[10px] text-white/80">Typically replies in under 2 minutes</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsLiveChatOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 flex-1 h-80 overflow-y-auto space-y-3 bg-base-200/20 text-xs">
            {liveChatMessages.map((msg, i) => {
              const isUser = msg.sender === 'user'
              return (
                <div
                  key={i}
                  className={`p-3 rounded-xl max-w-[80%] ${
                    isUser
                      ? 'ml-auto bg-primary text-white rounded-br-none'
                      : 'mr-auto bg-base-100 text-base-content border border-base-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                  <span className={`block text-[9px] mt-1 ${isUser ? 'text-white/70 text-right' : 'text-base-content/50'}`}>
                    {msg.time}
                  </span>
                </div>
              )
            })}
          </div>

          <form onSubmit={handleSendLiveChatMessage} className="p-3 bg-base-100 border-t border-base-200 flex items-center gap-2">
            <input
              type="text"
              value={liveChatInput}
              onChange={(e) => setLiveChatInput(e.target.value)}
              placeholder="Ask a question or explain your issue..."
              className="flex-1 px-3 py-2 text-xs bg-base-200/50 border border-base-200 rounded-lg focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!liveChatInput.trim()}
              className="p-2 bg-primary text-white rounded-lg hover:bg-primary-focus transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
