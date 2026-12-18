import { Link } from 'react-router';
import type { Character } from '../../types/character';

interface CharacterListProps {
  characters: Character[];
  searchString: string;
}

export function CharacterList({ characters, searchString }: CharacterListProps) {
  return (
    <ul className="characters-list">
      {characters.map((character) => (
        <li key={character.id}>
          <Link to={`/characters/${character.id}${searchString}`}>
            <img src={character.image} alt={character.name} width="150" height="150" />
            <span>{character.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
