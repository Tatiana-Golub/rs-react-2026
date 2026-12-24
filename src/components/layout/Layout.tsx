import { Link, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header>
        <Link to="/">KIMCHI.</Link>

        <nav>
          <Link to="/catalog">Menu</Link>
          <Link to="/cart">Cart</Link>
        </nav>
      </header>

      <Outlet />

      <footer>
        <p>© Kimchi</p>
      </footer>
    </>
  );
}
