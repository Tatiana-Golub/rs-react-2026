import { Link, useLocation, useParams } from 'react-router';
import { useCharacter } from '../../hooks/useCharacter';
import { CharacterDetailsState } from './CharacterDetailsState';
import './CharacterDetails.css';

export function CharacterDetails() {
  const { id } = useParams();
  const location = useLocation();
  const request = useCharacter(id);

  if (!id) {
    return null;
  }

  return (
    <aside className="character-details">
      <Link
        className="close-details"
        replace
        to={`/characters${location.search}`}
        aria-label="Close character details"
      >
        Close
      </Link>
      <CharacterDetailsState request={request} />
    </aside>
  );
}
