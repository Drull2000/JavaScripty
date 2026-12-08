import type { CourseDetails } from '@/entities/course'
import { CourseReviews } from '@/features/course-reviews'

interface CourseDetailsPageProps {
  course: CourseDetails
  isAuthenticated: boolean
  onBack: () => void
  onLogin: () => void
}

export function CourseDetailsPage({
  course,
  isAuthenticated,
  onBack,
  onLogin,
}: CourseDetailsPageProps) {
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
        <CourseReviews
          courseId={course.id}
          isAuthenticated={isAuthenticated}
          onLogin={onLogin}
        />
      </section>
    </main>
  )
}
