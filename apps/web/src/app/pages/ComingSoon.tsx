import { Link } from 'react-router-dom'

export default function ComingSoon({
  part,
  title,
  text,
}: {
  part: string
  title: string
  text: string
}) {
  return (
    <section className="container page page--center" aria-labelledby="stub-h">
      <p className="badge rise">
        <span className="badge__dot" aria-hidden="true" />
        {part === '404' ? 'Not found' : `Built in ${part}`}
      </p>
      <h1 id="stub-h" className="page__title rise">{title}</h1>
      <p className="page__lead rise">{text}</p>
      <div className="page__actions">
        <Link className="btn btn--secondary btn--lg" to="/">
          <span>Back to Welcome</span>
        </Link>
      </div>
    </section>
  )
}