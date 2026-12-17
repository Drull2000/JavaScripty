import { memo, useState } from 'react'
import clsx from 'clsx'

interface CourseCardProps {
  id: string
  title: string
  teacher: string
  credits: number
  description?: string
  isActive?: boolean
  isSelected?: boolean
  onSelect?: (courseId: string) => void
  onOpenDetails?: (courseId: string) => void
}

export const CourseCard = memo(function CourseCard({
  id,
  title,
  teacher,
  credits,
  description,
  isActive = true,
  isSelected = false,
  onSelect,
  onOpenDetails,
}: CourseCardProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <article
      className={clsx(
        'course-card',
        isActive ? 'course-card--active' : 'course-card--completed',
        isSelected && 'course-card--selected',
      )}
    >
      <h3>{title}</h3>
      {description && <p className="course-card__description">{description}</p>}
      <button className="course-card__toggle" type="button" onClick={() => setIsOpen((open) => !open)}>
        {isOpen ? 'Сховати' : 'Показати'}
      </button>
      {isOpen && (
        <div className="course-card__details">
          <p>Викладач: {teacher}</p>
          <p>Кредити: {credits}</p>
          <div className="course-card__status">
            {isActive ? 'В процесі вивчення...' : 'Курс завершено'}
          </div>
        </div>
      )}
      {onSelect && (
        <button className="course-card__select" type="button" onClick={() => onSelect(id)}>
          Обрати курс <span aria-hidden="true">→</span>
        </button>
      )}
      {onOpenDetails && (
        <button className="course-card__details-button" type="button" onClick={() => onOpenDetails(id)}>
          Деталі курсу <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  )
})
