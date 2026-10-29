import {
  Ticket,
  Clock,
  CreditCard,
  MapPin,
  CheckCircle2,
  Bell,
} from 'lucide-react'

export const operations = [
  {
    icon: Ticket,
    title: 'Ticket booking',
    description: 'Reserve a service slot',
  },
  {
    icon: Clock,
    title: 'UTC scheduling',
    description: 'One shared time standard',
  },
  {
    icon: CreditCard,
    title: 'Payments',
    description: 'Collect booking deposits',
  },
  {
    icon: MapPin,
    title: 'Locations',
    description: 'Choose the right branch',
  },
  {
    icon: CheckCircle2,
    title: 'Confirmations',
    description: 'Ticket, time, and place',
  },
  {
    icon: Bell,
    title: 'Reminders',
    description: 'Keep visitors informed',
  },
]
