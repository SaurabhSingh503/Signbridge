import { Link } from 'react-router-dom'

const ITEMS = [
  {
    h: 'What SignBridge is',
    p: 'A student research prototype that recognises a small, defined set of Indian Sign Language signs through a camera, shows the result as text, and lets the person confirm it before it is used or spoken.',
  },
  {
    h: 'What it is not',
    p: 'It is not a certified interpreter and it does not translate general ISL. Sign language has its own grammar, facial expression and use of space. If something important is being said, use a human interpreter.',
  },
  {
    h: 'How “not sure” works',
    p: 'When the model’s confidence is below a threshold set on separate validation data, the app shows “Not sure, please repeat” instead of guessing. Confidence is a hint, never a guarantee, so you always confirm the text.',
  },
  {
    h: 'Your privacy',
    p: 'The camera starts only after you press a button and has a visible status light. Processing is designed to happen on your device. Video is not recorded or uploaded by default, and no account is needed.',
  },
  {
    h: 'How it is tested',
    p: 'Evaluation uses signers who were never in the training data, and reports per-sign results, how often the app is wrongly confident, how often it asks for a repeat, and response time. Small student datasets cannot show accuracy for all users.',
  },
  {
    h: 'Data and credits',
    p: 'Reference and research data come from public ISL resources used under their licences, plus recordings made with written consent. Sources, licences and the ISL advisors who reviewed the vocabulary will be credited here.',
  },
]

export default function About() {
  return (
    <section className="container page" aria-labelledby="about-h">
      <p className="eyebrow rise">About</p>
      <h1 id="about-h" className="page__title rise">
        Honest about what it can and can’t do.
      </h1>
      <p className="page__lead rise">
        A trustworthy narrow tool is more useful than an impressive claim. Here is exactly what
        this prototype does.
      </p>

      <div className="about-grid">
        {ITEMS.map((i) => (
          <article key={i.h} className="card about-card">
            <h2>{i.h}</h2>
            <p>{i.p}</p>
          </article>
        ))}
      </div>

      <div className="page__actions">
        <Link className="btn btn--primary btn--lg" to="/setup">
          <span>Start conversation</span>
        </Link>
        <Link className="btn btn--secondary btn--lg" to="/vocabulary">
          <span>See supported signs</span>
        </Link>
      </div>
    </section>
  )
}