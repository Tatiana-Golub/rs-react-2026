import { Outlet, useLocation, useMatch, useNavigate } from 'react-router';
import { useCharacters } from '../../hooks/useCharacters';
import { CharacterSearchForm } from './CharacterSearchForm';
import { CharactersContent } from './CharactersContent';
import { useCharactersQuery } from './useCharactersQuery';
import './CharactersPage.css';

export function CharactersPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const hasSelectedCharacter = Boolean(useMatch('/characters/:id'));
  const { page, search, searchParams } = useCharactersQuery();
  const request = useCharacters({ page, search });

  function handleSearch(value: string) {
    const nextParams = new URLSearchParams();
    nextParams.set('page', '1');

    const normalizedSearch = value.trim();

    if (normalizedSearch) {
      nextParams.set('search', normalizedSearch);
    }

    navigate(`/characters?${nextParams.toString()}`, { replace: true });
  }

  function handlePageChange(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));

    navigate(`/characters?${nextParams.toString()}`);
  }

  return (
    <section className="characters-page">
      <h1>Rick and Morty Characters</h1>
      <CharacterSearchForm key={search} search={search} onSearch={handleSearch} />

      <div className={`characters-layout${hasSelectedCharacter ? ' has-details' : ''}`}>
        <div className="characters-list-panel">
          <CharactersContent
            request={request}
            page={page}
            searchString={location.search}
            onPageChange={handlePageChange}
          />
        </div>

        <Outlet />
      </div>
    </section>
  );
}
