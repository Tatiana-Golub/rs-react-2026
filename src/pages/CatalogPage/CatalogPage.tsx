import './CatalogPage.css';

const categories = [
  { id: 'all', label: 'ALL' },
  { id: 'rice-bowls', label: 'RICE & BOWLS' },
  { id: 'street-food', label: 'STREET FOOD' },
  { id: 'noodles', label: 'NOODLES' },
  { id: 'sides-drinks', label: 'SIDES & DRINKS' },
];

export function CatalogPage() {
  return (
    <section className="catalog">
      <div className="catalog__intro">
        <p className="catalog__eyebrow">A LITTLE TASTE OF KOREA</p>
        <h1 className="catalog__title">OUR MENU</h1>
        <p className="catalog__description">
          Discover your Korean food favourites.
          <br />
          From comforting classics to exciting street food.
        </p>
      </div>

      <nav className="catalog__categories" aria-label="Product categories">
        {categories.map((category) => (
          <button className="catalog__category" type="button" key={category.id}>
            {category.label}
          </button>
        ))}
      </nav>

      <div className="catalog__products"></div>
    </section>
  );
}
