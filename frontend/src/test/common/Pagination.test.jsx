import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Pagination from '../../pages/admin/components/Pagination.jsx'

describe('Pagination Component', () => {
  it('renders nothing when totalPages is 1 and totalItems is 0', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} totalItems={0} onPageChange={vi.fn()} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders current page information and item count', () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        totalItems={45}
        pageSize={10}
        itemLabel="tenants"
        onPageChange={vi.fn()}
      />
    )

    expect(screen.getByText('11-20')).toBeInTheDocument()
    expect(screen.getByText('45')).toBeInTheDocument()
    expect(screen.getByText(/tenants/i)).toBeInTheDocument()
  })

  it('triggers onPageChange when page button is clicked', () => {
    const handlePageChange = vi.fn()
    render(
      <Pagination
        currentPage={1}
        totalPages={4}
        totalItems={40}
        pageSize={10}
        onPageChange={handlePageChange}
      />
    )

    const nextBtn = screen.getByRole('button', { name: /Next page/i })
    fireEvent.click(nextBtn)
    expect(handlePageChange).toHaveBeenCalledWith(2)

    const page3Btn = screen.getByRole('button', { name: '3' })
    fireEvent.click(page3Btn)
    expect(handlePageChange).toHaveBeenCalledWith(3)
  })

  it('disables previous and first buttons on first page', () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={3}
        totalItems={30}
        pageSize={10}
        onPageChange={vi.fn()}
      />
    )

    const firstBtn = screen.getByRole('button', { name: /First page/i })
    const prevBtn = screen.getByRole('button', { name: /Previous page/i })
    expect(firstBtn).toBeDisabled()
    expect(prevBtn).toBeDisabled()
  })

  it('disables next and last buttons on last page', () => {
    render(
      <Pagination
        currentPage={3}
        totalPages={3}
        totalItems={30}
        pageSize={10}
        onPageChange={vi.fn()}
      />
    )

    const nextBtn = screen.getByRole('button', { name: /Next page/i })
    const lastBtn = screen.getByRole('button', { name: /Last page/i })
    expect(nextBtn).toBeDisabled()
    expect(lastBtn).toBeDisabled()
  })
})
