import { StudentDashboardPage } from '@/pages/student-dashboard'
import { MainLayout } from './layouts/MainLayout'
import './styles/index.css'
import './styles/App.css'

export function App() {
  return (
    <MainLayout>
      <StudentDashboardPage />
    </MainLayout>
  )
}
