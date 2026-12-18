import { useState } from 'react';

interface CharacterSearchFormProps {
  search: string;
  onSearch: (value: string) => void;
}

export function CharacterSearchForm({ search, onSearch }: CharacterSearchFormProps) {
  const [value, setValue] = useState(search);

  return (
    <form
      className="search-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
      }}
    >
      <label htmlFor="character-search">Search characters</label>
      <input
        id="character-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Enter a character name"
      />
      <button type="submit">Search</button>
    </form>
  );
}
