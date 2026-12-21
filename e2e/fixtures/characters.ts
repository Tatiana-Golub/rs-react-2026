import type { Character, CharacterListResponse } from '../../src/types/character';

export const rick: Character = {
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

export const morty: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  location: {
    name: 'Earth',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/2',
  created: '2017-11-04T18:50:21.651Z',
};

export const summer: Character = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Female',
  origin: {
    name: 'Earth',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  location: {
    name: 'Earth',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/3.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/3',
  created: '2017-11-04T18:50:21.651Z',
};

function createCharacterList(results: Character[], pages = 3): CharacterListResponse {
  return {
    info: {
      count: results.length,
      pages,
      next: pages > 1 ? 'https://rickandmortyapi.com/api/character?page=2' : null,
      prev: null,
    },
    results,
  };
}

export const firstPage = createCharacterList([rick, morty]);

export const secondPage = createCharacterList([summer]);

export const rickSearchResults = createCharacterList([rick], 1);

export const rickSearchResultsPageTwo = createCharacterList([rick], 3);

export const emptySearchResponse = {
  error: 'There is nothing here',
};
