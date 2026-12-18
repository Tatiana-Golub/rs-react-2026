import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

export function useCharactersQuery() {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageParam = searchParams.get('page');
  const parsedPage = Number(pageParam);
  const isValidPage =
    pageParam !== null &&
    /^\d+$/u.test(pageParam) &&
    Number.isSafeInteger(parsedPage) &&
    parsedPage > 0;

  const page = isValidPage ? parsedPage : 1;
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    if (!isValidPage) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [isValidPage, searchParams, setSearchParams]);

  return { page, search, searchParams };
}
