import { useState, useRef } from 'react'
import { api } from '../services/api'
import styles from './HomePage.module.css'

export default function HomePage({ navigate, setAnalysisResult, setResumeText }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf', 'docx', 'txt'].includes(ext)) {
      setError('Only PDF, DOCX or TXT files please!')
      return
    }
    setError('')
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleAnalyse = async () => {
    if (!file) return
    setLoading(true); setError('')
    try {
      const result = await api.analyseResume(file)
      if (result.error) {
        setError(result.error)
        return
      }
      setAnalysisResult(result)
      setResumeText(result.resume_text || '')
      navigate('analyse')
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong. Make sure backend is running!'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-content">

      {/* Hero */}
      <div className={`${styles.hero} animate-fadeUp`}>
        <div className={styles.badge}>Created by Kalyan</div>
        <h1 className={styles.title}>
          Your Resume,<br />
          <em>Resume ATS</em>
        </h1>
        <p className={styles.subtitle}>
          Upload your resume. Get an AI score, skill gap analysis, improvement tips,
          and a role-based mock interview — all in seconds.
        </p>
      </div>

      {/* Upload Card */}
      <div className={`${styles.section} animate-fadeUp2`}>
        <p className="section-label">Step 01 — Upload Your Resume</p>
        <div
          className={`${styles.uploadCard} ${dragging ? styles.dragging : ''} ${file ? styles.hasFile : ''}`}
          onClick={() => !loading && inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <div className={styles.uploadIcon}>{file ? '✅' : '📄'}</div>
          {file ? (
            <>
              <h3 className={styles.uploadTitle}>{file.name}</h3>
              <p className={styles.uploadSub}>{(file.size / 1024).toFixed(1)} KB · Click to change</p>
            </>
          ) : (
            <>
              <h3 className={styles.uploadTitle}>Drop your resume here</h3>
              <p className={styles.uploadSub}>Drag & drop or click to browse</p>
            </>
          )}
          <span className={styles.uploadTag}>PDF · DOCX · TXT · Max 5MB</span>
        </div>

        {error && (
          <div className={styles.errorBox}>
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div className={styles.loadingBox}>
            <span className="spinner" style={{ borderTopColor: 'var(--accent)', borderColor: 'var(--accent-soft)' }}></span>
            <p>AI analysing your resume... This may take 10-20 seconds</p>
          </div>
        )}

        {file && !loading && (
          <div className={styles.analyseRow}>
            <button className="btn-primary" onClick={handleAnalyse}>
              Analyse Resume →
            </button>
            <button className="btn-ghost" onClick={() => { setFile(null); setError('') }}>
              Remove file
            </button>
          </div>
        )}
      </div>

      {/* Features */}
      <div className={`${styles.section} animate-fadeUp3`}>
        <p className="section-label">What you get</p>
        <div className={styles.featuresGrid}>
          {[
            { icon: '📊', title: 'Resume Score', desc: 'AI analyses formatting, content, and ATS compatibility with an accurate score.', badge: 'ATS Ready', color: '#EEF3FF', badgeColor: '#2563EB' },
            { icon: '🎯', title: 'JD Match', desc: 'Paste any job description and instantly see how well your resume matches.', badge: 'Smart Match', color: '#DCFCE7', badgeColor: '#16A34A' },
            { icon: '🔍', title: 'Skill Gap', desc: 'See exactly which skills you have vs what the job demands.', badge: 'Gap Finder', color: '#FFF0E8', badgeColor: '#EA580C' },
            { icon: '✍️', title: 'Improvements', desc: 'Section-by-section AI suggestions to make your resume stand out.', badge: 'AI Powered', color: '#F5F3FF', badgeColor: '#7C3AED' },
            { icon: '🎙️', title: 'Mock Interview', desc: '10 AI questions based on your role + resume with instant feedback.', badge: 'Role Based', color: '#FFF7ED', badgeColor: '#C2410C' },
          ].map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <div className={styles.featureIcon} style={{ background: f.color }}>{f.icon}</div>
              <h4 className={styles.featureTitle}>{f.title}</h4>
              <p className={styles.featureDesc}>{f.desc}</p>
              <span className={styles.featureBadge} style={{ color: f.badgeColor, background: f.color }}>{f.badge}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}