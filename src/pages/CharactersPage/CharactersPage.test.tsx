import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiError } from '../../api/charactersApi';
import { useCharacters } from '../../hooks/useCharacters';
import type { Character, CharacterListResponse } from '../../types/character';
import { CharactersPage } from './CharactersPage';

vi.mock('../../hooks/useCharacters', () => ({
  useCharacters: vi.fn(),
}));

const characters: Character[] = [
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
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Earth', url: '' },
    image: 'https://example.com/morty.png',
    episode: [],
    url: 'https://example.com/character/2',
    created: '2017-11-04T18:50:21.651Z',
  },
];

const characterList: CharacterListResponse = {
  info: {
    count: 2,
    pages: 3,
    next: 'https://example.com/character?page=2',
    prev: null,
  },
  results: characters,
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
        <Route path="/characters" element={<CharactersPage />}>
          <Route path=":id" element={<p>Character details placeholder</p>} />
        </Route>
        <Route path="/about" element={<h1>About</h1>} />
      </Routes>
      <LocationProbe />
      <BackButton />
    </MemoryRouter>,
  );
}

describe('CharactersPage', () => {
  beforeEach(() => {
    vi.mocked(useCharacters).mockReturnValue({
      status: 'success',
      data: characterList,
    });
  });

  describe('URL normalization', () => {
    it('adds the default page parameter when it is missing', async () => {
      renderCharacters({ initialEntries: ['/characters'] });

      await waitFor(() => {
        expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
      });
    });

    it.each(['abc', '0', '-1'])(
      'replaces an invalid page parameter (%s) with page=1',
      async (page) => {
        renderCharacters({
          initialEntries: [`/characters?page=${page}`],
        });

        await waitFor(() => {
          expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
        });
      },
    );

    it('passes the normalized page to the hook for an invalid URL', () => {
      renderCharacters({
        initialEntries: ['/characters?page=abc'],
      });

      expect(useCharacters).toHaveBeenCalledWith({
        page: 1,
        search: '',
      });
    });

    it('passes page and search parameters from the URL to the hook', () => {
      renderCharacters({
        initialEntries: ['/characters?page=2&search=rick'],
      });

      expect(useCharacters).toHaveBeenCalledWith({
        page: 2,
        search: 'rick',
      });
    });

    it('replaces an invalid URL instead of adding a history entry', async () => {
      const user = userEvent.setup();

      renderCharacters({
        initialEntries: ['/about', '/characters?page=abc'],
        initialIndex: 1,
      });

      await waitFor(() => {
        expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
      });

      await user.click(screen.getByRole('button', { name: 'Go back' }));

      expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
    });
  });

  describe('search', () => {
    it('initializes the search field from the URL', () => {
      renderCharacters({
        initialEntries: ['/characters?page=2&search=rick'],
      });

      expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('rick');
    });

    it('updates the URL and resets the page when searching', async () => {
      const user = userEvent.setup();

      renderCharacters({
        initialEntries: ['/characters?page=3'],
      });

      await user.type(screen.getByRole('searchbox'), 'rick{Enter}');

      expect(screen.getByLabelText('Current URL')).toHaveTextContent(
        '/characters?page=1&search=rick',
      );
    });

    it('removes the search parameter when submitting an empty search', async () => {
      const user = userEvent.setup();

      renderCharacters({
        initialEntries: ['/characters?page=3&search=rick'],
      });

      const searchInput = screen.getByRole('searchbox');

      await user.clear(searchInput);
      await user.click(screen.getByRole('button', { name: 'Search' }));

      expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
    });

    it('closes character details when submitting a new search', async () => {
      const user = userEvent.setup();

      renderCharacters({
        initialEntries: ['/characters/183?page=2&search=rick'],
      });

      expect(screen.getByText('Character details placeholder')).toBeInTheDocument();

      const searchInput = screen.getByRole('searchbox');

      await user.clear(searchInput);
      await user.type(searchInput, 'morty{Enter}');

      expect(screen.getByLabelText('Current URL')).toHaveTextContent(
        '/characters?page=1&search=morty',
      );
      expect(screen.queryByText('Character details placeholder')).not.toBeInTheDocument();
    });
  });

  describe('character list', () => {
    it('renders characters and preserves query parameters in character links', () => {
      renderCharacters({
        initialEntries: ['/characters?page=2&search=rick'],
      });

      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByText('Morty Smith')).toBeInTheDocument();

      expect(screen.getByRole('link', { name: /Rick Sanchez/iu })).toHaveAttribute(
        'href',
        '/characters/1?page=2&search=rick',
      );
    });

    it('shows a loading indicator while characters are loading', () => {
      vi.mocked(useCharacters).mockReturnValue({ status: 'loading' });

      renderCharacters();

      expect(screen.getByText('Loading characters...')).toBeInTheDocument();
    });

    it('shows a message when no characters are found', () => {
      vi.mocked(useCharacters).mockReturnValue({
        status: 'success',
        data: {
          ...characterList,
          info: { ...characterList.info, pages: 0 },
          results: [],
        },
      });

      renderCharacters();

      expect(screen.getByText('No characters found.')).toBeInTheDocument();
    });
  });

  describe('error states', () => {
    it('shows a link to the first page when the requested page does not exist', () => {
      vi.mocked(useCharacters).mockReturnValue({
        status: 'error',
        error: createApiError('Page not found', 'page-not-found'),
      });

      renderCharacters({
        initialEntries: ['/characters?page=5&search=rick'],
      });

      expect(screen.getByText('Page not found.')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Go to the first page' })).toHaveAttribute(
        'href',
        '/characters?page=1&search=rick',
      );
    });

    it('shows a general error message for other errors', () => {
      vi.mocked(useCharacters).mockReturnValue({
        status: 'error',
        error: new Error('Network error'),
      });

      renderCharacters();

      expect(
        screen.getByText('Something went wrong while loading characters.'),
      ).toBeInTheDocument();
    });
  });
});
