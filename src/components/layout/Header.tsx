import { Link } from 'react-router';

export function Header() {
  return (
    <header className="header">
      <Link to="/" className="header__logo">
        KIMCHI
      </Link>

      <nav className="header__nav" aria-label="Main navigation">
        <Link to="/catalog" className="header__menu-link">
          MENU
        </Link>

        <Link to="/cart" className="header__cart-link" aria-label="Shopping cart">
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.5h8.8a2 2 0 0 0 2-1.5L22 7H6" />
            <circle cx="10" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
          </svg>
        </Link>

        <button className="header__theme-button" type="button" aria-label="Toggle theme">
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
