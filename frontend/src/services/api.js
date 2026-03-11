import axios from 'axios'

const BASE = 'https://resume-ats-8xzr.onrender.com'

export const api = {
  analyseResume: async (file) => {
    const form = new FormData()
    form.append('file', file)
    const res = await axios.post(`${BASE}/analyse`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  matchJD: async (resumeText, jdText) => {
    const res = await axios.post(`${BASE}/match-jd`, {
      resume_text: resumeText,
      jd_text: jdText
    })
    return res.data
  },

  getSuggestions: async (resumeText) => {
    const res = await axios.post(`${BASE}/suggestions`, {
      resume_text: resumeText
    })
    return res.data
  },

  generateQuestions: async (role, resumeText) => {
    const res = await axios.post(`${BASE}/interview/questions`, {
      role,
      resume_text: resumeText
    })
    return res.data
  },

  evaluateAnswer: async (question, answer, role) => {
    const res = await axios.post(`${BASE}/interview/evaluate`, {
      question,
      answer,
      role
    })
    return res.data
  }
}