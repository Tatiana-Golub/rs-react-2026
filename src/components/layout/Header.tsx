import { Link } from 'react-router';
import { useTheme } from '../../context/ThemeContext';
import { ThemeIcon } from './ThemeIcon';
import { CartLink } from './CartLink';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <Link to="/" className="header__logo">
        KIMCHI
      </Link>
      <nav className="header__nav" aria-label="Main navigation">
        <Link to="/catalog" className="header__menu-link">
          MENU
        </Link>
        <CartLink />
        <button
          className="header__theme-button"
          type="button"
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          onClick={toggleTheme}
        >
          <ThemeIcon theme={theme} />
        </button>
      </nav>
    </header>
  );
}
