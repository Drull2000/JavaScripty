import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CourseCard } from './CourseCard'

describe('CourseCard', () => {
  it('shows course title and keeps details collapsed initially', () => {
    render(<CourseCard id="c1" title="React" teacher="Олена" credits={4} />)

    expect(screen.getByRole('heading', { name: 'React' })).toBeInTheDocument()
    expect(screen.queryByText('Викладач: Олена')).not.toBeInTheDocument()
  })

  it('reveals course details when expanded', () => {
    render(<CourseCard id="c1" title="React" teacher="Олена" credits={4} />)

    fireEvent.click(screen.getByRole('button', { name: 'Показати' }))

    expect(screen.getByText('Викладач: Олена')).toBeInTheDocument()
    expect(screen.getByText('Кредити: 4')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сховати' })).toBeInTheDocument()
  })

  it('calls the selection and details callbacks', () => {
    const onSelect = vi.fn()
    const onOpenDetails = vi.fn()
    render(
      <CourseCard
        id="c1"
        title="React"
        teacher="Олена"
        credits={4}
        onSelect={onSelect}
        onOpenDetails={onOpenDetails}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Обрати курс/ }))
    fireEvent.click(screen.getByRole('button', { name: /Деталі курсу/ }))

    expect(onSelect).toHaveBeenCalledWith('c1')
    expect(onOpenDetails).toHaveBeenCalledWith('c1')
  })
})
