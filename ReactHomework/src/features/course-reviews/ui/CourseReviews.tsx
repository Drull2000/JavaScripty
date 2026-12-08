import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import type { CourseReview } from '../model/types'

interface CourseReviewsProps {
  courseId: string
  isAuthenticated: boolean
  onLogin: () => void
}

const builtInReviews: CourseReview[] = [
  { id: 'r1', author: 'Марія К.', rating: 5, text: 'Матеріал подано зрозуміло, а практичні модулі допомогли закріпити тему.' },
  { id: 'r2', author: 'Артем С.', rating: 4, text: 'Корисний курс із добре структурованою програмою та цікавими прикладами.' },
]

export function CourseReviews({ courseId, isAuthenticated, onLogin }: CourseReviewsProps) {
  const storageKey = `course_reviews_${courseId}`
  const [savedReviews, setSavedReviews] = useState<CourseReview[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]') as CourseReview[]
    } catch {
      return []
    }
  })
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const reviews = [...builtInReviews, ...savedReviews]

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isAuthenticated) {
      onLogin()
      return
    }
    const cleanText = text.trim()
    if (!cleanText) {
      toast.error('Напишіть текст відгуку')
      return
    }

    const review: CourseReview = {
      id: `${Date.now()}`,
      author: 'Владислав',
      rating,
      text: cleanText,
    }
    const nextReviews = [...savedReviews, review]
    setSavedReviews(nextReviews)
    localStorage.setItem(storageKey, JSON.stringify(nextReviews))
    setText('')
    setRating(5)
    toast.success('Відгук додано')
  }

  return (
    <aside className="course-detail__reviews">
      <p className="section-label"><span>02</span> відгуки</p>
      <h2>Що кажуть студенти</h2>
      <div className="course-detail__review-list">
        {reviews.map((review) => (
          <article key={review.id}>
            <div>
              <strong>{review.author}</strong>
              <span aria-label={`Оцінка ${review.rating} з 5`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
            </div>
            <p>{review.text}</p>
          </article>
        ))}
      </div>

      {isAuthenticated ? (
        <form className="course-detail__review-form" onSubmit={handleSubmit}>
          <fieldset>
            <legend>Ваша оцінка</legend>
            <div>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  className={value <= rating ? 'is-selected' : ''}
                  onClick={() => setRating(value)}
                  aria-label={`Оцінка ${value}`}
                  key={value}
                >
                  ★
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            Відгук
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} placeholder="Поділіться враженнями..." />
          </label>
          <button type="submit">Додати відгук</button>
        </form>
      ) : (
        <div className="course-detail__login">
          <p>Щоб залишити відгук, увійдіть в акаунт.</p>
          <button type="button" onClick={onLogin}>Увійти</button>
        </div>
      )}
    </aside>
  )
}
