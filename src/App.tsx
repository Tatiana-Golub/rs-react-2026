import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './layouts/AppLayout';
import { AboutPage } from './pages/AboutPage/AboutPage';
import { CharacterDetails } from './pages/CharacterDetails/CharacterDetails';
import { CharactersPage } from './pages/CharactersPage/CharactersPage';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to="/characters?page=1" replace />} />
        <Route path="characters" element={<CharactersPage />}>
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
