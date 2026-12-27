import { Link } from 'react-router';
import './HomePage.css';

export function HomePage() {
  return (
    <section className="hero">
      <img
        className="hero__image"
        src="/images/hero-korean-food.jpg"
        alt="A variety of traditional Korean dishes"
      />

      <div className="hero__content">
        <p className="hero__eyebrow">A LITTLE TASTE OF KOREA</p>

        <h1 className="hero__title">Korean food. Big mood.</h1>

        <p className="hero__description">Discover your Korean food favourites.</p>

        <Link className="hero__button" to="/catalog">
          Explore menu <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
