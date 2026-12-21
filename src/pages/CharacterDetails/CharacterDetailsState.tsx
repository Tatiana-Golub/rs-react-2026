import { isApiError } from '../../api/charactersApi';
import type { RequestState } from '../../hooks/requestState';
import type { Character } from '../../types/character';
import { CharacterDetailsContent } from './CharacterDetailsContent';

interface CharacterDetailsStateProps {
  request: RequestState<Character>;
}

export function CharacterDetailsState({ request }: CharacterDetailsStateProps) {
  if (request.status === 'idle' || request.status === 'loading') {
    return <output>Loading character...</output>;
  }

  if (request.status === 'error') {
    const isCharacterNotFound =
      isApiError(request.error) && request.error.kind === 'character-not-found';

    return (
      <div className="error-state" role="alert">
        {isCharacterNotFound ? (
          <p>Character not found.</p>
        ) : (
          <p>Something went wrong while loading this character.</p>
        )}
      </div>
    );
  }

  return <CharacterDetailsContent character={request.data} />;
}
