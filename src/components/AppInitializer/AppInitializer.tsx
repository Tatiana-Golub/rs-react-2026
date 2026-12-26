import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { fetchProducts } from '../../store/products/productsSlice';

interface AppInitializerProps {
  children: ReactNode;
}

export function AppInitializer({ children }: AppInitializerProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return children;
}
