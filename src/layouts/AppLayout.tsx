import { NavLink, Outlet } from 'react-router';
import './AppLayout.css';

export function AppLayout() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <nav>
          <NavLink className="app-logo" to="/characters">
            Rick &amp; Morty
          </NavLink>
          <NavLink
            className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`}
            to="/characters?page=1"
          >
            Characters
          </NavLink>
          <NavLink
            className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`}
            to="/about"
          >
            About
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>Rick and Morty Character Catalog</p>
      </footer>
    </div>
  );
}
