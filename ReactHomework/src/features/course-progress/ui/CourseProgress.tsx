import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { updateCourseModuleStatus } from '../api/updateCourseModuleStatus'
import type { Course } from '@/entities/course'

export interface CourseProgressProps {
  course?: Course;
  onCompleteLesson?: () => Promise<void> | void;
  onResetProgress?: () => void;
}

const getSavedValue = (key: string, defaultValue: string): string => {
  const saved = localStorage.getItem(key);
  return saved !== null ? saved : defaultValue;
};

export function CourseProgress({
  course,
  onCompleteLesson,
  onResetProgress
}: CourseProgressProps) {
  const [lastActivity, setLastActivity] = useState<string>(() => {
    return course ? getSavedValue(`course_activity_${course.id}`, "Курс не розпочато") : "Курс не розпочато";
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const storageKey = course ? `course_activity_${course.id}` : ''

  useEffect(() => {
    if (!storageKey) return
    setLastActivity(getSavedValue(storageKey, "Курс не розпочато"));
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey) return
    localStorage.setItem(storageKey, lastActivity);
  }, [lastActivity, storageKey]);

  if (!course) {
    return (
      <div className="course-progress-empty">
        <p>Оберіть курс зі списку, щоб переглянути детальний прогрес.</p>
      </div>
    );
  }

  const isCourseCompleted = course.completedLessons >= course.totalLessons;
  const currentLesson = isCourseCompleted ? course.totalLessons : course.completedLessons + 1;
  const progressPercentage = Math.round((course.completedLessons / course.totalLessons) * 100);

  const handleComplete = async () => {
    if (isCourseCompleted || isUpdating) return;

    setIsUpdating(true);
    try {
      const moduleIndex = course.completedLessons;
      await updateCourseModuleStatus(course.id, moduleIndex)

      const currentTime = new Date().toLocaleTimeString("uk-UA");
      setLastActivity(`Завершено урок ${course.completedLessons + 1}. Оновлено ${currentTime}`);
      await onCompleteLesson?.();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Не вдалося оновити статус модуля");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReset = () => {
    setLastActivity("Прогрес скинуто. Курс не розпочато");
    localStorage.removeItem(storageKey);

    if (onResetProgress) {
      onResetProgress();
    }
  };

  return (
    <article className="course-progress-card">
      <div className="course-progress-header">
        <h2 className="course-progress-title">📈 Прогрес курсу: {course.title}</h2>
        <span className="course-progress-tag">прогрес</span>
      </div>

      <div className="course-progress-body">
        <div className="course-progress-counter">
          <p className="course-progress-counter-label">Пройдено</p>
          <div className="course-progress-counter-value">
            {course.completedLessons}
            <span className="course-progress-counter-total">/{course.totalLessons}</span>
          </div>
          <p className="course-progress-counter-label">уроків</p>
        </div>

        <div className="course-progress-bar-wrapper">
          <div className="course-progress-status">
            {isCourseCompleted
              ? "🎉 Вітаємо, курс завершено!"
              : `Поточний: Урок №${currentLesson}`}
          </div>
          <div className="course-progress-bar-track">
            <div
              className="course-progress-bar-fill"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <p className="course-progress-activity">
        <strong>Остання активність:</strong> {lastActivity}
      </p>

      <div className="course-progress-actions">
        <button
          className="btn-complete"
          onClick={handleComplete}
          disabled={isCourseCompleted || isUpdating}
        >
          {isCourseCompleted ? "Курс завершено" : isUpdating ? "Збереження..." : "Позначити урок пройденим"}
        </button>

        <button className="btn-reset" onClick={handleReset}>
          Скинути прогрес
        </button>
      </div>
    </article>
  );
}