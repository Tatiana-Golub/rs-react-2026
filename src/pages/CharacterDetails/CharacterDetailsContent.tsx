import type { Character } from '../../types/character';

interface CharacterDetailsContentProps {
  character: Character;
}

export function CharacterDetailsContent({ character }: CharacterDetailsContentProps) {
  return (
    <article>
      <h2>{character.name}</h2>

      <img src={character.image} alt={character.name} width="200" height="200" />

      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>

        <dt>Species</dt>
        <dd>{character.species}</dd>

        <dt>Gender</dt>
        <dd>{character.gender}</dd>

        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>

        <dt>Location</dt>
        <dd>{character.location.name}</dd>
      </dl>
    </article>
  );
}
