import { NavLink, Outlet } from 'react-router';

export function AppLayout() {
  return (
    <>
      <header>
        <nav>
          <NavLink to="/characters">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <p>Rick and Morty Character Catalog</p>
      </footer>
    </>
  );
}
