export type ProductCategory = 'rice-bowls' | 'street-food' | 'noodles' | 'sides-drinks';

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  image: string;
  isBestseller: boolean;
  isSpicy: boolean;
}
