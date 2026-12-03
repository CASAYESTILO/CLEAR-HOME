import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag } from 'lucide-react';
import { getSupabaseClient } from './lib/supabase';
import AdminPanel from './AdminPanel';

const fallbackCategories = [];

function formatPrice(price) {
  if (price === null || price === undefined || price === '') return '';
  return new Intl.NumberFormat('es', { style: 'currency', currency: 'USD' }).format(Number(price));
}

export default function App() {
  if (window.location.pathname.replace(/\\/$/, '') === '/admin') return <AdminPanel />;

  const [categories, setCategories] = useState(fallbackCategories);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const supabase = getSupabaseClient();

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      if (!supabase) {
        setLoading(false);
        setLoadError('Falta configurar la conexión con Supabase.');
        return;
      }

      setLoading(true);
      setLoadError('');
      const [categoryResult, productResult] = await Promise.all([
        supabase.from('categories').select('id,name,slug,description,image_url').eq('active', true).order('name'),
        supabase.from('products').select('id,name,slug,description,price,image_url,category_id,categories(name)').eq('active', true).order('name')
      ]);

      if (cancelled) return;
      if (categoryResult.error || productResult.error) {
        setLoadError(categoryResult.error?.message || productResult.error?.message || 'No se pudo cargar el catálogo.');
      } else {
        setCategories(categoryResult.data || []);
        setProducts(productResult.data || []);
      }
      setLoading(false);
    }

    loadCatalog();
    return () => { cancelled = true; };
  }, [supabase]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = selectedCategory === 'all' || product.category_id === selectedCategory;
    const term = search.trim().toLocaleLowerCase();
    const matchesSearch = !term || `${product.name} ${product.description || ''} ${product.categories?.name || ''}`.toLocaleLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  }), [products, selectedCategory, search]);

  return (
    <>
      <header className="header">
        <button className="icon-button menu-button" aria-label="Abrir menú"><Menu size={21} /></button>
        <a className="brand" href="#">CLEAR<span>HOME</span></a>
        <nav className="nav">
          {categories.map((category) => <a key={category.id} href="#shop" onClick={() => setSelectedCategory(category.id)}>{category.name}</a>)}
        </nav>
        <div className="actions">
          <button className="icon-button" aria-label="Buscar" onClick={() => setSearchOpen((open) => !open)}><Search size={20} /></button>
          <button className="icon-button desktop-only" aria-label="Favoritos"><Heart size={20} /></button>
          <button className="icon-button bag" aria-label="Bolsa"><ShoppingBag size={20} /><span>0</span></button>
        </div>
      </header>

      {searchOpen && <div className="search-strip"><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar productos…" aria-label="Buscar productos" /></div>}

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
            <label className="filter-control">
              <span className="sr-only">Filtrar por categoría</span>
              <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
                <option value="all">Todas las categorías</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <ChevronDown size={17} />
            </label>
          </div>

          {loading ? <p className="catalog-message">Cargando catálogo…</p> : loadError ? <div className="catalog-message" role="status"><p>{loadError}</p><p>Configura las variables de entorno y ejecuta el SQL de <code>supabase/schema.sql</code>.</p></div> : visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image">
                    {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" /> : <div className="image-placeholder">CLEAR HOME</div>}
                    <button className="favorite" aria-label={`Guardar ${product.name}`}><Heart size={19} /></button>
                    <button className="quick-add">Ver producto <ArrowRight size={17} /></button>
                  </div>
                  <div className="product-info">
                    <p>{product.categories?.name || 'Clear Home'}</p>
                    <h3>{product.name}</h3>
                    <strong>{formatPrice(product.price)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="catalog-message">No encontramos productos en esta categoría todavía.</p>}
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">CLEAR<span>HOME</span></a>
        <p>Diseño para vivir mejor.</p>
        <div className="social"><a href="https://instagram.com" aria-label="Instagram">Instagram</a><a href="https://facebook.com" aria-label="Facebook">Facebook</a></div>
        <a className="admin-footer-link" href="/admin">Administración</a>
      </footer>
    </>
  );
}
