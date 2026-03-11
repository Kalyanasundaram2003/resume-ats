import styles from './Navbar.module.css'

export default function Navbar({ currentPage, navigate }) {
  return (
    <nav className={styles.nav}>
      <button className={styles.logo} onClick={() => navigate('home')}>
        <span className={styles.dot}></span>
        Resume ATS
      </button>
      <div className={styles.links}>
        <button
          className={`${styles.link} ${currentPage === 'home' ? styles.active : ''}`}
          onClick={() => navigate('home')}
        >
          Analyse
        </button>
        <button
          className={`${styles.link} ${currentPage === 'interview' ? styles.active : ''}`}
          onClick={() => navigate('interview')}
        >
          Interview
        </button>
        <button className={`btn-primary ${styles.cta}`} onClick={() => navigate('home')}>
          Upload Resume
        </button>
      </div>
    </nav>
  )
}