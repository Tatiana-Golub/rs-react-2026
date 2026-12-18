import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiError } from '../../api/charactersApi';
import { useCharacter } from '../../hooks/useCharacter';
import type { RequestState } from '../../hooks/requestState';
import type { Character } from '../../types/character';
import { CharacterDetails } from './CharacterDetails';

vi.mock('../../hooks/useCharacter', () => ({
  useCharacter: vi.fn(),
}));

const character: Character = {
  id: 183,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth (C-137)',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  location: {
    name: 'Citadel of Ricks',
    url: 'https://rickandmortyapi.com/api/location/3',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/183',
  created: '2017-11-04T18:48:46.250Z',
};

function LocationProbe() {
  const location = useLocation();

  return (
    <output aria-label="Current URL">
      {location.pathname}
      {location.search}
    </output>
  );
}

function BackButton() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate(-1)}>
      Back
    </button>
  );
}

function renderCharacterDetails(
  request: RequestState<Character>,
  initialEntries = ['/characters/183?page=2&search=rick'],
  initialIndex = 0,
) {
  vi.mocked(useCharacter).mockReturnValue(request);

  return render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
      <LocationProbe />
      <BackButton />
      <Routes>
        <Route path="/characters/:id" element={<CharacterDetails />} />
        <Route path="/characters" element={<p>Character list</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CharacterDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a loading message while the character is loading', () => {
    renderCharacterDetails({ status: 'loading' });

    expect(useCharacter).toHaveBeenCalledWith('183');
    expect(screen.getByText('Loading character...')).toBeInTheDocument();
  });

  it('renders character information after a successful request', () => {
    renderCharacterDetails({ status: 'success', data: character });

    expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('Alive')).toBeInTheDocument();
    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Male')).toBeInTheDocument();
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
    expect(screen.getByText('Citadel of Ricks')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute(
      'src',
      character.image,
    );
  });

  it('shows a not-found message when the character does not exist', () => {
    renderCharacterDetails({
      status: 'error',
      error: createApiError('Character not found', 'character-not-found', 404),
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Character not found.');
  });

  it('shows a generic error message for other request errors', () => {
    renderCharacterDetails({
      status: 'error',
      error: createApiError('Server error', 'server-error', 500),
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading this character.',
    );
  });

  it('closes the details and preserves page and search parameters', async () => {
    const user = userEvent.setup();

    renderCharacterDetails({ status: 'success', data: character });

    await user.click(screen.getByRole('link', { name: 'Close character details' }));

    expect(screen.getByText('Character list')).toBeInTheDocument();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=2&search=rick',
    );
  });

  it('replaces the details URL when closing instead of adding a history entry', async () => {
    const user = userEvent.setup();

    renderCharacterDetails(
      { status: 'success', data: character },
      ['/characters?page=1', '/characters/183?page=2&search=rick'],
      1,
    );

    await user.click(screen.getByRole('link', { name: 'Close character details' }));

    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
  });
});
