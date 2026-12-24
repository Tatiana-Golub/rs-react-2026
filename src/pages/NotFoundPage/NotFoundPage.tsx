import { Link } from 'react-router';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <section className="not-found">
      <p className="not-found__eyebrow">OOPS! SOMETHING WENT WRONG</p>

      <h1 className="not-found__title">404</h1>

      <h2 className="not-found__subtitle">Page not found</h2>

      <p className="not-found__description">Looks like this page is not on our menu.</p>

      <Link className="not-found__button" to="/">
        Back to home <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
