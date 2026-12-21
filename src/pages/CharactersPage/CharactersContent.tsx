import { Link } from 'react-router';
import { isApiError } from '../../api/charactersApi';
import type { CharacterListResponse } from '../../types/character';
import type { RequestState } from '../../hooks/requestState';
import { CharacterList } from './CharacterList';
import { Pagination } from './Pagination';

interface CharactersContentProps {
  request: RequestState<CharacterListResponse>;
  page: number;
  searchString: string;
  onPageChange: (page: number) => void;
}

export function CharactersContent({
  request,
  page,
  searchString,
  onPageChange,
}: CharactersContentProps) {
  if (request.status === 'idle' || request.status === 'loading') {
    return <output>Loading characters...</output>;
  }

  if (request.status === 'error') {
    const isPageNotFound = isApiError(request.error) && request.error.kind === 'page-not-found';

    const params = new URLSearchParams(searchString);
    params.set('page', '1');
    const firstPageUrl = `/characters?${params.toString()}`;

    return (
      <div className="error-state" role="alert">
        {isPageNotFound ? (
          <>
            <p>Page not found.</p>
            <Link to={firstPageUrl}>Go to the first page</Link>
          </>
        ) : (
          <p>Something went wrong while loading characters.</p>
        )}
      </div>
    );
  }

  if (request.data.results.length === 0) {
    return <p>No characters found.</p>;
  }

  return (
    <>
      <CharacterList characters={request.data.results} searchString={searchString} />
      <Pagination page={page} totalPages={request.data.info.pages} onPageChange={onPageChange} />
    </>
  );
}
