import { BookOpen, Calculator, ChevronDown, CircleHelp, FlaskConical, Moon, Sun } from 'lucide-react'
import { competition as c } from '../config/competition'
import { estimateDisclaimer } from '../lib/format'
import { Card } from './Controls'
import { GitHubLink } from './GitHubLink'

const developer = { name: 'Mustafa Nadim', rollNumber: '24F3002017' }

export function Header({ theme, toggleTheme, onAbout }: { theme: 'light' | 'dark'; toggleTheme: () => void; onAbout: () => void }) {
  return (
    <header className="site-header">
      <div className="site-width header-inner">
        <a href="#top" className="brand">
          <span className="brand-icon"><Calculator size={21} strokeWidth={2.1} aria-hidden="true" /></span>
          <span><strong>MLP ScoreCalc</strong><small>IITM BS · {c.term}</small></span>
        </a>
        <nav aria-label="Site links">
          <a href="#methodology" className="header-method"><BookOpen size={16} aria-hidden="true" />Methodology</a>
          <button type="button" className="header-about" aria-label="About" onClick={onAbout}><CircleHelp size={16} aria-hidden="true" /><span>About</span></button>
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          </button>
        </nav>
      </div>
    </header>
  )
}

export function Footer({ onAbout }: { onAbout: () => void }) {
  return (
    <footer className="site-footer">
      <div className="site-width footer-inner">
        <div className="footer-top">
          <div><strong>MLP ScoreCalc · {c.term}</strong><p>Made by a student, for students.</p></div>
          <nav aria-label="Footer links"><button type="button" onClick={onAbout}>About</button><a href="#methodology">Calculation methodology</a></nav>
        </div>
        <p>MLP ScoreCalc is an independent, student-made project developed by <strong className="developer-credit">{developer.name} ({developer.rollNumber})</strong>. It is not an official IIT Madras portal and is not affiliated with or endorsed by IIT Madras.</p>
        <p>{estimateDisclaimer}</p>
        <GitHubLink label="Follow me on GitHub" />
        <p className="footer-copyright">© 2026 MLP ScoreCalc</p>
      </div>
    </footer>
  )
}

export function AboutDeveloper() {
  return (
    <p className="about-developer">
      <strong className="developer-credit">Developed by {developer.name}</strong><br />
      Roll number: {developer.rollNumber}<br />
      IIT Madras BS Student
      <span className="about-profile">GitHub: <GitHubLink /></span>
    </p>
  )
}

const methods = [
  {
    title: 'Leaderboard formula', pages: 'Page 4',
    official: 'The guidelines scale your best score against the cutoff and the top leaderboard score.',
    detail: `For ${c.term}, L = ${c.leaderboardMax} × (Best − Cutoff) ÷ (${c.topScore} − Cutoff). The top score is fixed and the official cutoff is entered by the student. Scores at or below the cutoff earn zero marks. Crossing the cutoff requires a strictly higher score.`,
  },
  {
    title: 'Submission formula', pages: 'Pages 4–5',
    official: `The top ${c.topPercent}% on the public leaderboard earn ${c.submissionMax} marks. Otherwise, fewer than ${c.submissionMinimum} valid submissions earn zero marks. For all other counts, S = ${c.submissionMax} × (N − ${c.submissionMinimum}) ÷ (Nmax − ${c.submissionMinimum}).`,
    detail: `Only submissions from the registered notebook count. Enter the observed leaderboard maximum. The formula requires Nmax above ${c.submissionMinimum}. A zero denominator leaves the formula result incomplete.`,
  },
  {
    title: 'Total score and registration penalty', pages: 'Pages 1, 4–5',
    official: `The base score combines notebook, milestones, leaderboard, submissions and Level-2 viva. Late registration costs ${c.latePenaltyPerWeek} mark per week.`,
    detail: `This term’s calculator awards one mark per completed milestone. The estimate adds confirmed bonus marks and subtracts the entered penalty. It assumes zero penalty initially and leaves partial-week rounding to the official assessment.`,
  },
  {
    title: 'Bonus eligibility', pages: 'Pages 2–3',
    official: `May and September 2026 theory students can earn up to ${c.bonusMax} bonus marks in Batch 1. Batch 2 and January 2026 or earlier earn zero.`,
    detail: `Confirm your batch and eligibility before the bonus enters your estimate. A confirmed five-mark bonus raises the maximum estimate to ${c.baseMax + c.bonusMax}.`,
  },
  {
    title: 'Mandatory passing requirements', pages: 'Pages 1–5, 7–9',
    official: `Successful registration, crossing the cutoff by your term deadline, at least ${c.milestoneMinimum} milestones, Level-1 viva clearance, and Level-2 viva clearance with at least ${c.vivaMinimum}/${c.vivaMax} are mandatory.`,
    detail: 'Current scores and expected viva marks help with planning. Deadline compliance and viva clearance depend on the actual outcomes you report.',
  },
  {
    title: 'Target grades and reverse leaderboard', pages: 'Pages 3–5',
    official: `The guidelines define the marking formulas and the Level-2 viva minimum of ${c.vivaMinimum}/${c.vivaMax}. Exact letter-grade boundaries are unspecified.`,
    detail: 'Grade thresholds are provisional. The planner subtracts all fixed marks from each target threshold, applies the viva minimum, and rounds the displayed requirement upward to the next hundredth where needed. The reverse leaderboard calculator rearranges the leaderboard formula to find the required Kaggle score.',
  },
]

export function FormulaExplanation() {
  return (
    <Card id="methodology" title="Calculation methodology" description="Sources and assumptions behind the calculator." icon={BookOpen} className="methodology">
      {methods.map(({ title, pages, official, detail }) => (
        <details key={title}>
          <summary><span>{title}</span><span className="method-pages">{pages}</span><ChevronDown size={17} className="disclosure-arrow" aria-hidden="true" /></summary>
          <div className="method-text">
            <p><strong>MLP Project Guidelines ({pages.toLowerCase()}).</strong> {official}</p>
            <p><strong>Calculator implementation.</strong> {detail}</p>
          </div>
        </details>
      ))}
    </Card>
  )
}

export function ExampleBanner() {
  return <div className="example-banner"><FlaskConical size={18} aria-hidden="true" /><p><strong>Hypothetical example.</strong> All example scores, counts and statuses are illustrative. Reset to start a personal estimate.</p></div>
}
