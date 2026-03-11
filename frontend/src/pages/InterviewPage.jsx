import { useState } from 'react'
import { api } from '../services/api'
import styles from './InterviewPage.module.css'

export default function InterviewPage({ resumeText, navigate }) {
  const [role, setRole] = useState('')
  const [step, setStep] = useState('setup')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluations, setEvaluations] = useState([])
  const [loading, setLoading] = useState(false)
  const [evalLoading, setEvalLoading] = useState(false)

  const handleStart = async () => {
    if (!role.trim()) return
    setLoading(true)
    try {
      const res = await api.generateQuestions(role, resumeText || 'General candidate')
      setQuestions(res.questions || res)
      setStep('interview')
      setCurrentQ(0)
      setEvaluations([])
    } catch {
      alert('Error generating questions. Make sure backend is running!')
    } finally { setLoading(false) }
  }

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return
    setEvalLoading(true)
    try {
      const q = questions[currentQ]
      const ev = await api.evaluateAnswer(
        typeof q === 'string' ? q : q.question,
        answer, role
      )
      const newEvals = [...evaluations, { question: q, answer, evaluation: ev }]
      setEvaluations(newEvals)
      if (currentQ + 1 >= questions.length) {
        setStep('results')
      } else {
        setCurrentQ(currentQ + 1)
        setAnswer('')
      }
    } catch {
      alert('Error evaluating. Check backend!')
    } finally { setEvalLoading(false) }
  }

  const avgScore = evaluations.length
    ? Math.round(evaluations.reduce((acc, e) => acc + (e.evaluation?.score || 0), 0) / evaluations.length * 10)
    : 0

  const currentQuestion = questions[currentQ]
  const qText = typeof currentQuestion === 'string' ? currentQuestion : currentQuestion?.question

  return (
    <div className="page-content">

      {/* Setup */}
      {step === 'setup' && (
        <div className="animate-fadeUp">
          <p className="section-label">Mock Interview</p>
          <h2 className={styles.pageTitle}>Practice Interview</h2>
          <p className={styles.pageSubtitle}>
            Tell us your target role. AI will generate 10 tailored interview questions
            based on your resume and give instant feedback on your answers.
          </p>
          <div className={styles.setupCard}>
            <div className={styles.interviewIcon}>🎙️</div>
            <h3 className={styles.setupTitle}>What role are you applying for?</h3>
            <input
              className={styles.roleInput}
              type="text"
              placeholder="e.g. Frontend Developer, Data Scientist..."
              value={role}
              onChange={e => setRole(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleStart()}
            />
            <div className={styles.roleSuggestions}>
              {['Frontend Developer', 'Backend Developer', 'Full Stack Developer',
                'Data Scientist', 'UI/UX Designer', 'Product Manager'].map(r => (
                <button key={r} className={styles.roleChip} onClick={() => setRole(r)}>
                  {r}
                </button>
              ))}
            </div>
            <button
              className="btn-primary"
              style={{ marginTop: '1.5rem' }}
              onClick={handleStart}
              disabled={loading || !role.trim()}
            >
              {loading
                ? <><span className="spinner"></span> Generating Questions...</>
                : 'Start Interview →'
              }
            </button>
          </div>
        </div>
      )}

      {/* Interview */}
      {step === 'interview' && (
        <div className="animate-fadeIn">
          <div className={styles.interviewHeader}>
            <div>
              <p className="section-label">Mock Interview · {role}</p>
              <h2 className={styles.pageTitle}>Question {currentQ + 1} of {questions.length}</h2>
            </div>
            <div className={styles.progressPills}>
              {questions.map((_, i) => (
                <div key={i} className={`${styles.pill}
                  ${i < currentQ ? styles.pillDone : i === currentQ ? styles.pillActive : ''}`}
                />
              ))}
            </div>
          </div>

          <div className={styles.questionCard}>
            <div className={styles.qNum}>Question {currentQ + 1}</div>
            <p className={styles.qText}>{qText}</p>
            {currentQuestion?.type && (
              <span className={styles.qType}>{currentQuestion.type}</span>
            )}
          </div>

          <div className={styles.answerSection}>
            <label className={styles.answerLabel}>Your Answer</label>
            <textarea
              className={styles.answerBox}
              placeholder="Type your answer here... Take your time and be thorough."
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              rows={6}
            />
            <div className={styles.answerFooter}>
              <span className={styles.charCount}>{answer.length} characters</span>
              <button
                className="btn-primary"
                onClick={handleSubmitAnswer}
                disabled={evalLoading || !answer.trim()}
              >
                {evalLoading
                  ? <><span className="spinner"></span> Evaluating...</>
                  : currentQ + 1 === questions.length ? 'Submit & See Results →' : 'Next Question →'
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {step === 'results' && (
        <div className="animate-fadeIn">
          <p className="section-label">Interview Complete</p>
          <div className={styles.resultsHeader}>
            <div>
              <h2 className={styles.pageTitle}>Interview Results</h2>
              <p style={{ color: 'var(--ink-light)', fontSize: '0.9rem' }}>Role: {role}</p>
            </div>
            <div className={styles.totalScore}>
              <div className={styles.totalNum}
                style={{ color: avgScore >= 70 ? 'var(--green)' : avgScore >= 50 ? 'var(--accent)' : 'var(--orange)' }}>
                {avgScore}
              </div>
              <div className={styles.totalLabel}>Overall Score</div>
            </div>
          </div>

          <div className={styles.evalList}>
            {evaluations.map((ev, i) => {
              const score = (ev.evaluation?.score || 0) * 10
              const scoreColor = score >= 70 ? 'var(--green)' : score >= 50 ? 'var(--accent)' : 'var(--orange)'
              const qText = typeof ev.question === 'string' ? ev.question : ev.question?.question
              return (
                <div key={i} className={`card ${styles.evalCard}`}>
                  <div className={styles.evalTop}>
                    <div className={styles.evalQ}>
                      <span className={styles.evalNum}>Q{i + 1}</span>
                      <p>{qText}</p>
                    </div>
                    <div className={styles.evalScore} style={{ color: scoreColor }}>{score}</div>
                  </div>
                  <div className={styles.evalAnswer}>
                    <p className={styles.answerPreview}>
                      "{ev.answer.slice(0, 120)}{ev.answer.length > 120 ? '...' : ''}"
                    </p>
                  </div>
                  {ev.evaluation && (
                    <div className={styles.evalFeedback}>
                      {ev.evaluation.feedback && <p className={styles.feedGood}>✅ {ev.evaluation.feedback}</p>}
                      {ev.evaluation.improvement && <p className={styles.feedImprove}>💡 {ev.evaluation.improvement}</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className={styles.resultActions}>
            <button className="btn-secondary"
              onClick={() => { setStep('setup'); setEvaluations([]); setRole('') }}>
              Try Again
            </button>
            <button className="btn-primary" onClick={() => navigate('analyse')}>
              Back to Analysis →
            </button>
          </div>
        </div>
      )}

    </div>
  )
}