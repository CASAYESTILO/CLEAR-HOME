import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag, Instagram, Facebook } from 'lucide-react';

const categories = ['Living', 'Dining', 'Bedroom', 'Office', 'Outdoor'];

const products = [
  { id: 1, name: 'Cloud Lounge Chair', category: 'Living', price: '$1,280', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=85' },
  { id: 2, name: 'Oak Dining Table', category: 'Dining', price: '$2,450', image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=900&q=85' },
  { id: 3, name: 'Linea Sideboard', category: 'Living', price: '$1,890', image: 'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=900&q=85' },
  { id: 4, name: 'Soft Curve Sofa', category: 'Living', price: '$3,200', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85' },
  { id: 5, name: 'Sora Bed Frame', category: 'Bedroom', price: '$2,980', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85' },
  { id: 6, name: 'Studio Task Chair', category: 'Office', price: '$740', image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=85' }
];

export default function App() {
  return (
    <>
      <header className="header">
        <button className="icon-button menu-button" aria-label="Abrir menú"><Menu size={21} /></button>
        <a className="brand" href="#">CLEAR<span>HOME</span></a>
        <nav className="nav">
          {categories.map((item) => <a key={item} href="#shop">{item}</a>)}
        </nav>
        <div className="actions">
          <button className="icon-button" aria-label="Buscar"><Search size={20} /></button>
          <button className="icon-button desktop-only" aria-label="Favoritos"><Heart size={20} /></button>
          <button className="icon-button bag" aria-label="Bolsa"><ShoppingBag size={20} /><span>0</span></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Nueva colección · 2026</p>
            <h1>Objetos que hacen<br />del hogar un lugar.</h1>
            <p className="hero-text">Diseño atemporal, materiales honestos y piezas hechas para vivir contigo.</p>
            <a className="primary-button" href="#shop">Ver colección <ArrowRight size={18} /></a>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=90" alt="Sala de estar contemporánea" />
          </div>
        </section>

        <section className="shop" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Nuestro catálogo</p>
              <h2>Piezas esenciales</h2>
            </div>
            <button className="filter-button">Todas las categorías <ChevronDown size={17} /></button>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                  <button className="favorite" aria-label={`Guardar ${product.name}`}><Heart size={19} /></button>
                  <button className="quick-add">Ver producto <ArrowRight size={17} /></button>
                </div>
                <div className="product-info">
                  <p>{product.category}</p>
                  <h3>{product.name}</h3>
                  <strong>{product.price}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">CLEAR<span>HOME</span></a>
        <p>Diseño para vivir mejor.</p>
        <div className="social"><Instagram size={18} /><Facebook size={18} /></div>
      </footer>
    </>
  );
}
