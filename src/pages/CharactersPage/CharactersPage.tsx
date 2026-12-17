import { Outlet } from 'react-router';

export function CharactersPage() {
  return (
    <section>
      <h1>Characters</h1>
      <p>Character catalog will be displayed here.</p>
      <Outlet />
    </section>
  );
}
