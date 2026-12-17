import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CourseCard, courseDetailsData, selectCoursesByTitle, type Course } from '@/entities/course'
import { AssignmentDetailsSkeleton, HomeworkCard, assignments, getAssignments } from '@/entities/assignment'
import { getUserProfile, updateUserProfile, type UserProfile, StudentProfile } from '@/entities/profile'
import { CourseProgress } from '@/features/course-progress'
import { FocusTimer } from '@/features/focus-timer'
import { StudyLogs, type AddStudyLog } from '@/features/study-logs'
import { StudyReminder } from '@/features/study-reminder'
import { Section } from '@/shared/ui'
import { Header } from './ui/StudentHeader'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const AssignmentDetails = lazy(() =>
  import('@/features/complete-assignment').then((module) => ({ default: module.AssignmentDetails })),
)
const CourseDetailsPage = lazy(() =>
  import('./ui/CourseDetailsPage').then((module) => ({ default: module.CourseDetailsPage })),
)
const ProfileEditor = lazy(() =>
  import('@/features/profile-edit').then((module) => ({ default: module.ProfileEditor })),
)

const initialCourses: Course[] = [
  ...courseDetailsData.map((course, index) => ({
    id: course.id,
    title: course.title,
    description: course.description,
    completedLessons: course.completedModules,
    totalLessons: course.modules.length,
    teacher: course.teacher,
    credits: index + 3,
  })),
]

const lessons = [
  { topic: 'React: компоненти та props', date: 'Понеділок, 28 вересня · 10:00', isOnline: true, zoomLink: 'https://zoom.us/' },
  { topic: 'TypeScript у React-проєктах', date: 'Вівторок, 29 вересня · 14:30', isOnline: false },
  { topic: 'Практика: створення інтерфейсу', date: 'Четвер, 1 жовтня · 11:15', isOnline: true, zoomLink: 'https://zoom.us/' },
  { topic: 'Перевірка навчального проєкту', date: 'Пʼятниця, 2 жовтня · 16:00', isOnline: false },
]

const cityPhotos = [
  { title: 'Софійський собор', description: 'Одна з найвідоміших памʼяток Києва та України.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/P1030616-1.JPG?width=900' },
  { title: 'Андріївський узвіз', description: 'Історична вулиця, де мистецтво зустрічається з міським життям.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Andriyivskyi%20Descent%20in%20Kyiv%2C%202006.jpg?width=900' },
  { title: 'Дніпро та набережна', description: 'Місце для довгих прогулянок і спостереження за ритмом міста.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kyiv%20Dnieper.jpg?width=900' },
]

const bookReviews = [
  { author: 'Марія, студентка', rating: '★★★★★', text: 'Книга захоплює з перших сторінок і дуже живо передає атмосферу української природи.' },
  { author: 'Олег, читач', rating: '★★★★☆', text: 'Сильна історія про свободу, гідність і людей, які не відмовляються від себе.' },
  { author: 'Анна, книжковий клуб', rating: '★★★★★', text: 'Після прочитання хочеться обговорювати героїв і ще раз перечитати улюблені епізоди.' },
]

function LessonCard({ topic, date, isOnline, zoomLink }: typeof lessons[number]) {
  return (
    <article className={`lesson-card ${isOnline ? 'lesson-card--online' : 'lesson-card--offline'}`}>
      <div className="lesson-card__marker" aria-hidden="true">{isOnline ? '↗' : '⌂'}</div>
      <div className="lesson-card__content">
        <span className="lesson-card__type">{isOnline ? 'Онлайн заняття' : 'Офлайн заняття'}</span>
        <h3>{topic}</h3>
        <time>{date}</time>
        {isOnline && zoomLink && (
          <a className="lesson-card__button" href={zoomLink} target="_blank" rel="noreferrer">
            Підключитися до Zoom <span aria-hidden="true">→</span>
          </a>
        )}
        {!isOnline && <p className="lesson-card__notice">Аудиторія 404. Не забудьте ноутбук!</p>}
      </div>
    </article>
  )
}

function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return <p className="section-label"><span>{number}</span> {children}</p>
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return <div className="info-item"><dt>{label}</dt><dd>{value}</dd></div>
}

function PhotoCard({ title, description, image }: typeof cityPhotos[number]) {
  return (
    <article className="photo-card">
      <img src={image} alt={title} />
      <div className="photo-card__body">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
  )
}

function ReviewCard({ author, rating, text }: typeof bookReviews[number]) {
  return (
    <article className="review-card">
      <div className="review-card__top">
        <span className="rating">{rating}</span>
        <span className="review-author">{author}</span>
      </div>
      <p>“{text}”</p>
    </article>
  )
}

function ProtectedPage({ onLogin }: { onLogin: () => void }) {
  return (
    <main className="protected-page">
      <p className="eyebrow">Захищений розділ</p>
      <h1>Потрібна авторизація<span>.</span></h1>
      <p>Увійдіть в акаунт, щоб переглянути цей розділ.</p>
      <button type="button" onClick={onLogin}>Увійти в акаунт</button>
    </main>
  )
}

function CityTask() {
  return (
    <main className="content-grid">
      <section className="intro-panel">
        <SectionLabel number="01">місто, яке я люблю</SectionLabel>
        <h1>Київ<span>.</span></h1>
        <p className="lead">Столиця України, у якій давня історія поєднується з енергією сучасного міста.</p>
        <dl className="facts-list">
          <InfoItem label="Країна" value="Україна" />
          <InfoItem label="Рік заснування" value="482 рік" />
          <InfoItem label="Річка" value="Дніпро" />
        </dl>
      </section>
      <section className="details-panel">
        <div className="section-heading">
          <div>
            <SectionLabel number="02">місця з характером</SectionLabel>
            <h2>Куди варто завітати</h2>
          </div>
          <span className="section-count">03 / фото</span>
        </div>
        <div className="photo-grid">
          {cityPhotos.map((photo) => (
            <PhotoCard key={photo.title} {...photo} />
          ))}
        </div>
      </section>
    </main>
  )
}

function BookTask() {
  return (
    <main className="book-layout">
      <section className="book-intro">
        <SectionLabel number="01">книга, до якої повертаюсь</SectionLabel>
        <div className="book-cover" aria-hidden="true">
          <span>Тигролови</span>
          <small>Іван Багряний</small>
        </div>
        <div className="book-title">
          <h1>Тигролови<span>.</span></h1>
          <p>Іван Багряний</p>
        </div>
      </section>
      <section className="book-details">
        <div className="book-description">
          <SectionLabel number="02">чому саме вона</SectionLabel>
          <h2>Історія про свободу, яка не старіє</h2>
          <p>
            Роман розповідає про Григорій Многогрішного, який тікає від переслідувань і знаходить нове життя серед українців Зеленого Клину. Це динамічна книга про сміливість, кохання та право людини залишатися собою.
          </p>
          <dl className="book-facts">
            <InfoItem label="Жанр" value="Пригодницький роман" />
            <InfoItem label="Обсяг" value="256 сторінок" />
            <InfoItem label="Мова видання" value="Українська" />
          </dl>
        </div>
        <div className="reviews-block">
          <div className="section-heading">
            <div>
              <SectionLabel number="03">думки читачів</SectionLabel>
              <h2>Рецензії</h2>
            </div>
            <span className="section-count">03 / відгуки</span>
          </div>
          <div className="reviews-list">
            {bookReviews.map((review) => (
              <ReviewCard key={review.author} {...review} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export function StudentDashboardPage() {
  type AppView = 'homework' | 'homework-detail' | 'course-detail' | 'profile' | 'schedule' | 'tasks'
  const [view, setView] = useState<AppView>('homework')
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('app_authenticated') !== 'false')
  const [selectedCourseDetailsId, setSelectedCourseDetailsId] = useState(initialCourses[0].id)
  const [task, setTask] = useState<'city' | 'book'>('city')
  const [selectedHomework, setSelectedHomework] = useState(0)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const studyLogAdderRef = useRef<AddStudyLog | null>(null)

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('app_courses_data')
    return saved ? JSON.parse(saved) : initialCourses
  })

  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    return localStorage.getItem('selectedCourseId') || initialCourses[0].id
  })

  useEffect(() => {
    localStorage.setItem('app_courses_data', JSON.stringify(courses))
  }, [courses])

  useEffect(() => {
    localStorage.setItem('selectedCourseId', selectedCourseId)
  }, [selectedCourseId])

  useEffect(() => {
    const route = window.location.hash.replace('#', '')
    const routeMap: Record<string, AppView> = {
      '/homework': 'homework',
      '/profile': 'profile',
      '/schedule': 'schedule',
      '/tasks': 'tasks',
    }
    if (routeMap[route]) setView(routeMap[route])
  }, [])

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView)
    const routes: Record<AppView, string> = {
      homework: '/homework',
      'homework-detail': '/homework',
      'course-detail': '/courses',
      profile: '/profile',
      schedule: '/schedule',
      tasks: '/tasks',
    }
    window.location.hash = routes[nextView]
  }, [])

  const login = useCallback(() => {
    setIsAuthenticated(true)
    localStorage.setItem('app_authenticated', 'true')
  }, [])

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    localStorage.setItem('app_authenticated', 'false')
  }, [])

  const queryClient = useQueryClient()
  const profileQuery = useQuery({
    queryKey: ['user-profile'],
    queryFn: getUserProfile,
  })
  const profileMutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (savedProfile) => {
      queryClient.setQueryData<UserProfile>(['user-profile'], savedProfile)
    },
  })
  const assignmentsQuery = useQuery({
    queryKey: ['assignments'],
    queryFn: getAssignments,
  })
  const assignmentList = assignmentsQuery.data ?? assignments

  const filteredCourses = useMemo(
    () => selectCoursesByTitle(courses, searchQuery),
    [courses, searchQuery],
  )

  const activeCourse = courses.find((course: Course) => course.id === selectedCourseId) || courses[0]

  const registerStudyLogs = useCallback((addLog: AddStudyLog) => {
    studyLogAdderRef.current = addLog
  }, [])

  const handleCompleteLesson = useCallback(() => {
    const lessonNumber = activeCourse.completedLessons + 1
    studyLogAdderRef.current?.(activeCourse.title, lessonNumber)
    setCourses((prevCourses: Course[]) =>
      prevCourses.map((c: Course) =>
        c.id === selectedCourseId && c.completedLessons < c.totalLessons
          ? { ...c, completedLessons: c.completedLessons + 1 }
          : c
      )
    )
  }, [activeCourse, selectedCourseId])

  const handleResetProgress = useCallback(() => {
    setCourses((prevCourses: Course[]) =>
      prevCourses.map((c: Course) =>
        c.id === selectedCourseId ? { ...c, completedLessons: 0 } : c
      )
    )
  }, [selectedCourseId])

  const handleSelectCourse = useCallback((courseId: string) => {
    setSelectedCourseId(courseId)
  }, [])

  const handleOpenCourseDetails = useCallback((courseId: string) => {
    setSelectedCourseDetailsId(courseId)
    navigate('course-detail')
  }, [navigate])

  const handleBackFromCourseDetails = useCallback(() => {
    navigate('homework')
  }, [navigate])

  const handleTransfer = () => {
    if (!profileQuery.data || profileMutation.isPending) return

    const updatedProfile = {
      ...profileQuery.data,
      isOnline: !profileQuery.data.isOnline,
    }
    queryClient.setQueryData<UserProfile>(['user-profile'], updatedProfile)
    profileMutation.mutate(updatedProfile, {
      onError: () => {
        queryClient.setQueryData<UserProfile>(['user-profile'], profileQuery.data)
      },
    })
  }

  const isTasks = view === 'tasks'
  const isHomeworkView = view === 'homework' || view === 'homework-detail'
  const selectedCourseDetails = courseDetailsData.find((course) => course.id === selectedCourseDetailsId) || courseDetailsData[0]
  return (
    <div className={`app-shell ${isTasks ? 'tasks-shell' : ''}`}>
      <header className="site-header">
        <a className="brand" href="/">{isTasks ? 'my / react tasks' : 'study / space'}</a>
        <nav className="main-nav" aria-label="Розділи проєкту">
          <div className={`nav-dropdown ${isHomeworkView ? 'active' : ''}`}>
            <button
              className="nav-dropdown__trigger"
              type="button"
              aria-haspopup="true"
              aria-expanded={isHomeworkView}
              onClick={() => setView('homework')}
            >
              Домашні завдання <span aria-hidden="true">⌄</span>
            </button>
            <div className="nav-dropdown__menu">
              <button className={isHomeworkView ? 'active' : ''} type="button" onClick={() => setView('homework')}>
                <strong>Усі домашки</strong>
                <span>Прогрес і оцінки</span>
              </button>
              {assignments.map((item, index) => (
                <button key={item.title} className={view === 'homework-detail' && selectedHomework === index ? 'active' : ''} type="button" onClick={() => { setSelectedHomework(index); setView('homework-detail') }}>
                  <strong>Домашка {index + 1}</strong>
                  <span>{item.course}</span>
                </button>
              ))}
            </div>
          </div>
          <button className={view === 'schedule' ? 'active' : ''} onClick={() => setView('schedule')}>Розклад</button>
          <button className={view === 'profile' ? 'active' : ''} onClick={() => navigate('profile')}>Профіль</button>
          <button className={view === 'tasks' && task === 'city' ? 'active' : ''} onClick={() => { setTask('city'); setView('tasks') }}>Завдання 1</button>
          <button className={view === 'tasks' && task === 'book' ? 'active' : ''} onClick={() => { setTask('book'); setView('tasks') }}>Завдання 2</button>
        </nav>
        <button
          className="header-status header-status--button"
          type="button"
          onClick={isAuthenticated ? logout : login}
        >
          <span aria-hidden="true" /> {isAuthenticated ? 'Вийти' : 'Увійти'}
        </button>
      </header>

      {view === 'homework' && (
        isAuthenticated ? (
        <>
          <Header studentName="Владислав" />
          <StudentProfile
            name={profileQuery.data?.fullName || 'Владислав'}
            group="P-410"
            isOnline={profileQuery.data?.isOnline ?? true}
            onTransfer={handleTransfer}
          />
          <main>
            <div className="page-intro">
              <p className="eyebrow">Особистий кабінет студента</p>
              <h1>Мої домашні<br /><em>завдання.</em></h1>
              <p className="page-intro__description">Переглядайте прогрес, оцінки та завдання, які ще потрібно здати.</p>
            </div>

            <Section title="Мої домашки">
              <div className="homework-meta">
                <span>{assignmentList.length} завдання</span>
                <span className="legend"><i className="legend__completed" /> виконано <i className="legend__pending" /> у роботі</span>
              </div>
              <div className="homework-list">
                {assignmentList.map((item, index) => (
                  <HomeworkCard
                    key={item.id}
                    {...item}
                    onOpen={() => { setSelectedHomework(index); setView('homework-detail') }}
                  />
                ))}
              </div>
            </Section>

            <section className="courses-section">
              <div className="courses-section__heading">
                <p className="eyebrow">Навчальний кабінет / 03</p>
                <h2>Мої курси</h2>
              </div>
              <div className="courses-content">
                <input
                  className="course-search"
                  type="text"
                  placeholder="Пошук курсу..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                <p className="course-search__hint">Пошук за назвою курсу: <strong>{searchQuery}</strong></p>

                <div className="course-list">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((course: Course) => (
                      <div
                        key={course.id}
                      >
                        <CourseCard
                          {...course}
                          isActive={course.completedLessons < course.totalLessons}
                          isSelected={selectedCourseId === course.id}
                          onSelect={handleSelectCourse}
                          onOpenDetails={handleOpenCourseDetails}
                        />
                      </div>
                    ))
                  ) : (
                    <p className="course-empty">Курсів не знайдено.</p>
                  )}

                </div>
              </div>
            </section>

            <CourseProgress
              course={activeCourse}
              onCompleteLesson={handleCompleteLesson}
              onResetProgress={handleResetProgress}
            />
            <FocusTimer />
            <StudyReminder />
            <StudyLogs onRegister={registerStudyLogs} />
          </main>
          <footer className="site-footer">React + TypeScript <span>Обʼєднаний проєкт / 2026</span></footer>
        </>
        ) : (
          <ProtectedPage onLogin={login} />
        )
      )}

      {view === 'homework-detail' && (
        isAuthenticated ? (
          <Suspense fallback={<AssignmentDetailsSkeleton />}>
            {assignmentList[selectedHomework] && (
              <AssignmentDetails
                key={assignmentList[selectedHomework].id}
                assignment={assignmentList[selectedHomework]}
                number={`0${selectedHomework + 1}`}
                onBack={() => navigate('homework')}
              />
            )}
          </Suspense>
        ) : (
          <ProtectedPage onLogin={login} />
        )
      )}

      {view === 'course-detail' && (
        <Suspense
          fallback={
            <main className="course-detail" aria-busy="true">
              <p role="status">Завантаження деталей курсу...</p>
            </main>
          }
        >
          <CourseDetailsPage
            course={selectedCourseDetails}
            isAuthenticated={isAuthenticated}
            onBack={handleBackFromCourseDetails}
            onLogin={login}
          />
        </Suspense>
      )}

      {view === 'profile' && (
        isAuthenticated ? (
          <main>
            <div className="page-intro">
              <p className="eyebrow">Особистий кабінет студента</p>
              <h1>Редагування<br /><em>профілю.</em></h1>
            </div>
            <Suspense
              fallback={
                <section className="profile-editor" aria-busy="true">
                  <p role="status">Завантаження профілю...</p>
                </section>
              }
            >
              <ProfileEditor />
            </Suspense>
          </main>
        ) : (
          <ProtectedPage onLogin={login} />
        )
      )}

      {view === 'schedule' && (
        isAuthenticated ? (
        <main>
          <div className="page-intro">
            <p className="eyebrow">Особистий кабінет студента</p>
            <h1>Найближчі<br /><em>заняття.</em></h1>
            <p className="page-intro__description">Усі важливі зустрічі та практичні заняття в одному місці.</p>
          </div>
          <section className="schedule-section">
            <div className="schedule-section__heading">
              <p className="eyebrow">Навчальний тиждень / 01</p>
              <h2>Розклад</h2>
            </div>
            <div>
              <div className="schedule-meta">
                <span>4 заняття</span>
                <span className="legend"><i className="legend__online" /> онлайн <i className="legend__offline" /> офлайн</span>
              </div>
              <div className="lesson-list">
                {lessons.map((lesson) => <LessonCard key={lesson.topic} {...lesson} />)}
              </div>
            </div>
          </section>
        </main>
        ) : (
          <ProtectedPage onLogin={login} />
        )
      )}

      {view === 'tasks' && (
        <>
          <div className="task-switcher">
            <button className={task === 'city' ? 'active' : ''} onClick={() => setTask('city')}>Завдання 1 <span>Моє місто</span></button>
            <button className={task === 'book' ? 'active' : ''} onClick={() => setTask('book')}>Завдання 2 <span>Моя книга</span></button>
          </div>
          {task === 'city' ? <CityTask /> : <BookTask />}
        </>
      )}
    </div>
  )
}