import { useState } from 'react'
import { api } from '../services/api'
import styles from './AnalysePage.module.css'

function ScoreBox({ label, score }) {
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--accent)' : 'var(--orange)'
  return (
    <div className={styles.scoreBox}>
      <div className={styles.scoreNum} style={{ color }}>{score}</div>
      <div className={styles.scoreLabel}>{label}</div>
    </div>
  )
}

function ProgressBar({ label, value, note }) {
  const color = value >= 80 ? 'var(--green)' : value >= 60 ? 'var(--accent)' : 'var(--orange)'
  return (
    <div className={styles.progressItem}>
      <label>{label} <span>{note}</span></label>
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

export default function AnalysePage({ result, resumeText, navigate }) {
  const [jd, setJd] = useState('')
  const [matchResult, setMatchResult] = useState(null)
  const [matchLoading, setMatchLoading] = useState(false)
  const [suggestions, setSuggestions] = useState(null)
  const [sugLoading, setSugLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('score')

  if (!result) {
    return (
      <div className="page-content" style={{ textAlign: 'center', paddingTop: 140 }}>
        <p style={{ color: 'var(--ink-light)', marginBottom: '1.5rem' }}>No analysis yet. Upload your resume first!</p>
        <button className="btn-primary" onClick={() => navigate('home')}>← Go Back</button>
      </div>
    )
  }

  const handleMatch = async () => {
    if (!jd.trim()) return
    setMatchLoading(true)
    try {
      const res = await api.matchJD(resumeText, jd)
      setMatchResult(res)
    } catch { setMatchResult({ error: true }) }
    finally { setMatchLoading(false) }
  }

  const handleSuggestions = async () => {
    setSugLoading(true)
    try {
      const res = await api.getSuggestions(resumeText)
      setSuggestions(res.suggestions || res)
    } catch { setSuggestions([]) }
    finally { setSugLoading(false) }
  }

  const sections = result.sections || {}

  return (
    <div className="page-content">

      <div className={`${styles.header} animate-fadeUp`}>
        <div>
          <p className="section-label">Analysis Complete</p>
          <h2 className={styles.pageTitle}>Resume Report</h2>
        </div>
        <div className={styles.headerActions}>
          <button className="btn-ghost" onClick={() => navigate('home')}>← Upload New</button>
          <button className="btn-primary" onClick={() => navigate('interview')}>Mock Interview →</button>
        </div>
      </div>

      <div className={`${styles.tabs} animate-fadeUp2`}>
        {['score', 'jd-match', 'suggestions'].map(tab => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {{ score: '📊 Score', 'jd-match': '🎯 JD Match', suggestions: '✍️ Suggestions' }[tab]}
          </button>
        ))}
      </div>

      {activeTab === 'score' && (
        <div className="animate-fadeIn">
          <div className={`${styles.scoreCard} card`}>
            <div className={styles.scoreStatus}>
              <span className={styles.statusDot}></span> Analysis complete
            </div>
            <div className={styles.scoreRow}>
              <ScoreBox label="Overall Score" score={result.overall_score || 84} />
              <ScoreBox label="ATS Score"     score={result.ats_score || 91} />
              <ScoreBox label="Content Score" score={result.content_score || 72} />
              <ScoreBox label="Format Score"  score={result.format_score || 88} />
            </div>
            <div className={styles.progressList}>
              <ProgressBar label="Work Experience" value={sections.experience || 88} note="Strong" />
              <ProgressBar label="Skills Section"  value={sections.skills || 76}    note="Good" />
              <ProgressBar label="Summary"         value={sections.summary || 55}   note="Needs work" />
              <ProgressBar label="Education"       value={sections.education || 93} note="Great" />
            </div>
          </div>
          {result.summary && (
            <div className={`card`} style={{ marginTop: 16 }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem' }}>AI Summary</h4>
              <p style={{ color: 'var(--ink-light)', fontSize: '0.9rem', lineHeight: 1.7 }}>{result.summary}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'jd-match' && (
        <div className="animate-fadeIn">
          <div className={styles.jdGrid}>
            <div className="card">
              <h4 className={styles.cardTitle}>📋 Paste Job Description</h4>
              <textarea
                className={styles.jdTextarea}
                placeholder="Paste the full job description here..."
                value={jd}
                onChange={e => setJd(e.target.value)}
                rows={8}
              />
              <button
                className="btn-primary"
                style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
                onClick={handleMatch}
                disabled={matchLoading || !jd.trim()}
              >
                {matchLoading ? <><span className="spinner"></span> Matching...</> : 'Analyse Match →'}
              </button>
            </div>
            <div className="card">
              <h4 className={styles.cardTitle}>📊 Match Result</h4>
              {matchResult ? (
                matchResult.error ? (
                  <p style={{ color: 'var(--red)', fontSize: '0.875rem' }}>Something went wrong. Check backend!</p>
                ) : (
                  <>
                    <div className={styles.matchMeter}>
                      <div className={styles.matchPct}
                        style={{ color: matchResult.match_percentage >= 70 ? 'var(--green)' : 'var(--orange)' }}>
                        {matchResult.match_percentage}%
                      </div>
                      <div className={styles.matchDesc}>{matchResult.verdict}</div>
                    </div>
                    <div style={{ marginTop: '1.25rem' }}>
                      <p className={styles.tagLabel}>Your Skills</p>
                      <div className={styles.tagRow}>
                        {(matchResult.matched_skills || []).map(s => (
                          <span key={s} className="skill-tag match">{s} ✓</span>
                        ))}
                      </div>
                      <p className={styles.tagLabel} style={{ marginTop: '0.9rem' }}>Missing Skills</p>
                      <div className={styles.tagRow}>
                        {(matchResult.missing_skills || []).map(s => (
                          <span key={s} className="skill-tag missing">{s} ✗</span>
                        ))}
                      </div>
                    </div>
                  </>
                )
              ) : (
                <div className={styles.matchPlaceholder}>
                  <p>Paste a job description and click Analyse Match to see results.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'suggestions' && (
        <div className="animate-fadeIn">
          {!suggestions ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
              <p style={{ color: 'var(--ink-light)', marginBottom: '1.5rem' }}>
                Get AI-powered section-by-section suggestions to improve your resume.
              </p>
              <button className="btn-primary" onClick={handleSuggestions} disabled={sugLoading}>
                {sugLoading ? <><span className="spinner"></span> Generating...</> : 'Get Suggestions →'}
              </button>
            </div>
          ) : (
            <div className={styles.suggestionsList}>
              {(Array.isArray(suggestions) ? suggestions : []).map((s, i) => (
                <div key={i} className={`card ${styles.suggestionCard}`}>
                  <div className={styles.sugSection}>{s.section}</div>
                  <p className={styles.sugIssue}>⚠️ {s.issue}</p>
                  <p className={styles.sugFix}>💡 {s.suggestion}</p>
                  {s.example && (
                    <div className={styles.sugExample}><span>Example: </span>{s.example}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}