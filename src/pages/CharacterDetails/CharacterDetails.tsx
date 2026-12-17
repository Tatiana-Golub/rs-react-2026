import { useParams } from 'react-router';

export function CharacterDetails() {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  return (
    <section>
      <h2>Character Details</h2>
      <p>Character ID: {id}</p>
    </section>
  );
}
