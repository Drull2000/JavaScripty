import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import type { CourseDetails } from '../data/courses'

export interface CourseReview {
  id: string
  author: string
  rating: number
  text: string
}

interface CourseDetailsPageProps {
  course: CourseDetails
  isAuthenticated: boolean
  onBack: () => void
  onLogin: () => void
}

const builtInReviews: CourseReview[] = [
  { id: 'r1', author: 'Марія К.', rating: 5, text: 'Матеріал подано зрозуміло, а практичні модулі допомогли закріпити тему.' },
  { id: 'r2', author: 'Артем С.', rating: 4, text: 'Корисний курс із добре структурованою програмою та цікавими прикладами.' },
]

export default function CourseDetailsPage({
  course,
  isAuthenticated,
  onBack,
  onLogin,
}: CourseDetailsPageProps) {
  const storageKey = `course_reviews_${course.id}`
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
    <main className="course-detail">
      <button className="back-link" type="button" onClick={onBack}>← Назад до курсів</button>
      <section className="course-detail__hero">
        <div>
          <p className="section-label"><span>{course.id.replace('c', '0')}</span> курс</p>
          <h1>{course.title}<span>.</span></h1>
          <p className="lead">{course.description}</p>
        </div>
        <aside className="course-detail__summary">
          <span>Викладач</span>
          <strong>{course.teacher}</strong>
          <span>Прогрес</span>
          <strong>{course.completedModules} / {course.modules.length} модулів</strong>
        </aside>
      </section>

      <section className="course-detail__content">
        <div className="course-detail__modules">
          <p className="section-label"><span>01</span> програма</p>
          <h2>Модулі курсу</h2>
          <ol>
            {course.modules.map((module, index) => (
              <li className={module.isCompleted ? 'is-completed' : ''} key={module.name}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{module.name}</strong>
                <b>{module.isCompleted ? 'Пройдено' : 'Наступний модуль'}</b>
              </li>
            ))}
          </ol>
        </div>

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
      </section>
    </main>
  )
}
