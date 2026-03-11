import { useState } from 'react'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import AnalysePage from './pages/AnalysePage'
import InterviewPage from './pages/InterviewPage'
import './styles/global.css'

export default function App() {
  const [page, setPage] = useState('home')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const navigate = (p) => setPage(p)

  return (
    <div className="app">
      <Navbar currentPage={page} navigate={navigate} />
      {page === 'home' && <HomePage navigate={navigate} setAnalysisResult={setAnalysisResult} setResumeText={setResumeText} />}
      {page === 'analyse' && <AnalysePage result={analysisResult} resumeText={resumeText} navigate={navigate} />}
      {page === 'interview' && <InterviewPage resumeText={resumeText} navigate={navigate} />}
    </div>
  )
}