import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatCard from '../../pages/admin/components/StatCard.jsx'
import { TrendingUp } from 'lucide-react'

describe('StatCard Component', () => {
  it('renders label and formatted metric value', () => {
    render(
      <StatCard
        label="Total Revenue"
        value="$48,250"
        description="Across all tenants"
      />
    )

    expect(screen.getByText('Total Revenue')).toBeInTheDocument()
    expect(screen.getByText('$48,250')).toBeInTheDocument()
    expect(screen.getByText('Across all tenants')).toBeInTheDocument()
  })

  it('renders positive trend indicator with correct style', () => {
    render(
      <StatCard
        label="Active Bookings"
        value="1,420"
        trend="+14.2%"
        trendType="positive"
        icon={TrendingUp}
      />
    )

    const trendElement = screen.getByText('+14.2%')
    expect(trendElement).toBeInTheDocument()
    expect(trendElement.className).toContain('text-emerald-600')
  })

  it('renders negative trend indicator with rose color style', () => {
    render(
      <StatCard
        label="Cancellation Rate"
        value="3.1%"
        trend="-0.8%"
        trendType="negative"
      />
    )

    const trendElement = screen.getByText('-0.8%')
    expect(trendElement).toBeInTheDocument()
    expect(trendElement.className).toContain('text-rose-600')
  })
})
