import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CharacterListResponse } from '../../types/character';
import { useCharacters } from '../../hooks/useCharacters';
import { CharactersPage } from './CharactersPage';

vi.mock('../../hooks/useCharacters', () => ({
  useCharacters: vi.fn(),
}));

const characterList: CharacterListResponse = {
  info: {
    count: 2,
    pages: 3,
    next: 'https://example.com/character?page=2',
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth', url: '' },
      location: { name: 'Earth', url: '' },
      image: 'https://example.com/rick.png',
      episode: [],
      url: 'https://example.com/character/1',
      created: '2017-11-04T18:48:46.250Z',
    },
  ],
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
      Go back
    </button>
  );
}

interface RenderCharactersOptions {
  initialEntries?: string[];
  initialIndex?: number;
}

function renderCharacters({
  initialEntries = ['/characters?page=1'],
  initialIndex,
}: RenderCharactersOptions = {}) {
  return render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
      <Routes>
        <Route path="/characters" element={<CharactersPage />} />
      </Routes>
      <LocationProbe />
      <BackButton />
    </MemoryRouter>,
  );
}

describe('CharactersPage pagination', () => {
  beforeEach(() => {
    vi.mocked(useCharacters).mockReturnValue({
      status: 'success',
      data: characterList,
    });
  });

  it('hides pagination when there is only one page', () => {
    vi.mocked(useCharacters).mockReturnValue({
      status: 'success',
      data: {
        ...characterList,
        info: { ...characterList.info, pages: 1 },
      },
    });

    renderCharacters();

    expect(
      screen.queryByRole('navigation', { name: 'Character list pagination' }),
    ).not.toBeInTheDocument();
  });

  it('disables Previous on the first page', () => {
    renderCharacters();

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('disables Next on the last page', () => {
    renderCharacters({
      initialEntries: ['/characters?page=3'],
    });

    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('navigates to the previous page and preserves the search parameter', async () => {
    const user = userEvent.setup();

    renderCharacters({
      initialEntries: ['/characters?page=3&search=rick'],
    });

    await user.click(screen.getByRole('button', { name: 'Previous' }));

    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=2&search=rick',
    );
  });

  it('navigates to the next page and preserves the search parameter', async () => {
    const user = userEvent.setup();

    renderCharacters({
      initialEntries: ['/characters?page=1&search=rick'],
    });

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=2&search=rick',
    );
  });

  it('adds a history entry when navigating to the next page', async () => {
    const user = userEvent.setup();

    renderCharacters({
      initialEntries: ['/characters?page=1'],
    });

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=2');

    await user.click(screen.getByRole('button', { name: 'Go back' }));

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
  });
});
