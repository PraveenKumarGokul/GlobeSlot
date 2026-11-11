import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ThemedSelect from '../../components/common/ThemedSelect.jsx'

describe('ThemedSelect Component', () => {
  const options = [
    { value: 'all', label: 'All Items' },
    { value: 'active', label: 'Active Status' },
    { value: 'pending', label: 'Pending Review' },
    { value: 'archived', label: 'Archived Record' },
  ]

  it('renders with placeholder when no value is provided', () => {
    render(
      <ThemedSelect
        options={options}
        placeholder="Select an option"
        onChange={() => {}}
      />
    )
    expect(screen.getByText('Select an option')).toBeInTheDocument()
  })

  it('renders selected option label based on value', () => {
    render(
      <ThemedSelect
        value="active"
        options={options}
        onChange={() => {}}
      />
    )
    expect(screen.getByText('Active Status')).toBeInTheDocument()
  })

  it('opens options dropdown menu when button is clicked', () => {
    render(
      <ThemedSelect
        value="all"
        options={options}
        onChange={() => {}}
      />
    )
    const trigger = screen.getByRole('button')
    fireEvent.click(trigger)
    expect(screen.getByText('Pending Review')).toBeInTheDocument()
    expect(screen.getByText('Archived Record')).toBeInTheDocument()
  })

  it('calls onChange with selected value and closes menu on selection', () => {
    const handleChange = vi.fn()
    render(
      <ThemedSelect
        value="all"
        options={options}
        onChange={handleChange}
      />
    )
    const trigger = screen.getByRole('button')
    fireEvent.click(trigger)

    const pendingOption = screen.getByText('Pending Review')
    fireEvent.click(pendingOption)

    expect(handleChange).toHaveBeenCalledWith('pending')
    expect(screen.queryByText('Archived Record')).not.toBeInTheDocument()
  })

  it('does not open when disabled', () => {
    render(
      <ThemedSelect
        disabled={true}
        value="all"
        options={options}
        onChange={() => {}}
      />
    )
    const trigger = screen.getByRole('button')
    expect(trigger).toBeDisabled()
    fireEvent.click(trigger)
    expect(screen.queryByText('Pending Review')).not.toBeInTheDocument()
  })

  it('applies custom width styling without forcing w-max when menuClassName has w-full', () => {
    render(
      <ThemedSelect
        value="all"
        options={options}
        menuClassName="w-full"
        onChange={() => {}}
      />
    )
    const trigger = screen.getByRole('button')
    fireEvent.click(trigger)
    const menu = screen.getByText('Pending Review').closest('div[class*="absolute"]')
    expect(menu).toHaveClass('w-full')
    expect(menu.className).not.toContain('w-max')
  })

  it('applies right-alignment class when align is right', () => {
    render(
      <ThemedSelect
        value="all"
        options={options}
        align="right"
        onChange={() => {}}
      />
    )
    const trigger = screen.getByRole('button')
    fireEvent.click(trigger)
    const menu = screen.getByText('Pending Review').closest('div[class*="absolute"]')
    expect(menu).toHaveClass('right-0')
  })
})
