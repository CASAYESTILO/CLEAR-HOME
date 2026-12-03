import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, LogOut, Pencil, Plus, Trash2 } from 'lucide-react';
import { getSupabaseClient } from './lib/supabase';
import './admin.css';

const emptyCategory = { name: '', slug: '', description: '', image_url: '', active: true };
const emptyProduct = { name: '', slug: '', description: '', price: '', image_url: '', category_id: '', active: true };
const slugify = (value) => value.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function AdminPanel() {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!supabase) return;
    const [categoryResult, productResult] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase.from('products').select('*, categories(name)').order('name')
    ]);
    if (categoryResult.error || productResult.error) {
      setError(categoryResult.error?.message || productResult.error?.message);
      return;
    }
    setCategories(categoryResult.data || []);
    setProducts(productResult.data || []);
  }, [supabase]);

  const verifyAdmin = useCallback(async (currentSession) => {
    setSession(currentSession);
    if (!currentSession || !supabase) {
      setIsAdmin(false);
      setAuthLoading(false);
      return;
    }
    const { data, error: roleError } = await supabase.rpc('is_admin');
    setIsAdmin(!roleError && data === true);
    if (roleError) setError('No se pudo verificar el rol de administrador. Ejecuta el SQL de configuración en Supabase.');
    setAuthLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => { if (mounted) verifyAdmin(data.session); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) verifyAdmin(nextSession);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [supabase, verifyAdmin]);

  useEffect(() => {
    if (isAdmin) loadData();
  }, [isAdmin, loadData]);

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return setError('Falta configurar Supabase en las variables de entorno.');
    setBusy(true); setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError(signInError.message);
    setBusy(false);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setIsAdmin(false); setSession(null); window.location.assign('/');
  }

  function beginEdit(type, item) {
    setEditing({ type, id: item.id });
    if (type === 'category') setCategoryForm({ name: item.name, slug: item.slug, description: item.description || '', image_url: item.image_url || '', active: item.active });
    else setProductForm({ name: item.name, slug: item.slug, description: item.description || '', price: item.price, image_url: item.image_url || '', category_id: item.category_id || '', active: item.active });
    setMessage(''); setError('');
  }

  function cancelEdit() {
    setEditing(null); setCategoryForm(emptyCategory); setProductForm(emptyProduct);
  }

  async function saveItem(event, type) {
    event.preventDefault();
    if (!supabase) return;
    const form = type === 'category' ? categoryForm : productForm;
    const payload = { ...form, slug: form.slug.trim() || slugify(form.name), description: form.description.trim() || null, image_url: form.image_url.trim() || null };
    if (type === 'product') {
      payload.price = Number(form.price);
      payload.category_id = form.category_id || null;
    }
    setBusy(true); setError(''); setMessage('');
    const query = supabase.from(type === 'category' ? 'categories' : 'products');
    const result = editing?.type === type
      ? await query.update(payload).eq('id', editing.id)
      : await query.insert(payload);
    if (result.error) setError(result.error.message);
    else {
      setMessage(type === 'category' ? 'Categoría guardada.' : 'Producto guardado.');
      cancelEdit(); await loadData();
    }
    setBusy(false);
  }

  async function deleteItem(type, item) {
    const label = type === 'category' ? 'la categoría' : 'el producto';
    if (!window.confirm(`¿Eliminar ${label} «${item.name}»?`)) return;
    setBusy(true); setError(''); setMessage('');
    const { error: deleteError } = await supabase.from(type === 'category' ? 'categories' : 'products').delete().eq('id', item.id);
    if (deleteError) setError(deleteError.message);
    else { setMessage('Elemento eliminado.'); await loadData(); }
    setBusy(false);
  }

  if (authLoading) return <main className="admin-page"><p>Verificando acceso…</p></main>;

  if (!session || !isAdmin) return (
    <main className="admin-page">
      <a className="admin-back" href="/"><ArrowLeft size={17} /> Volver a la tienda</a>
      <section className="admin-login">
        <p className="eyebrow">CLEAR HOME</p>
        <h1>Administración</h1>
        {!supabase ? <p>Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Netlify.</p> : <form onSubmit={signIn} className="admin-form">
          <label>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button className="admin-primary" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>
        </form>}
        {session && !isAdmin && <p role="alert">Esta cuenta no tiene permisos de administrador.</p>}
        {error && <p className="admin-error" role="alert">{error}</p>}
        <p className="admin-hint">El acceso se crea desde Supabase; no hay registro público.</p>
      </section>
    </main>
  );

  return (
    <main className="admin-page admin-dashboard">
      <header className="admin-topbar"><a className="brand" href="/">CLEAR<span>HOME</span></a><span>{session.user.email}</span><button className="admin-secondary" onClick={signOut}><LogOut size={16} /> Cerrar sesión</button></header>
      <section className="admin-content">
        <p className="eyebrow">Panel privado</p><h1>Catálogo</h1>
        {message && <p className="admin-success" role="status">{message}</p>}{error && <p className="admin-error" role="alert">{error}</p>}
        <div className="admin-columns">
          <section className="admin-card">
            <h2>{editing?.type === 'category' ? 'Editar categoría' : 'Nueva categoría'}</h2>
            <form className="admin-form" onSubmit={(event) => saveItem(event, 'category')}>
              <label>Nombre<input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
              <label>Slug<input value={categoryForm.slug} onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })} placeholder="Se genera desde el nombre" /></label>
              <label>Descripción<textarea value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
              <label>URL de imagen<input type="url" value={categoryForm.image_url} onChange={(event) => setCategoryForm({ ...categoryForm, image_url: event.target.value })} /></label>
              <label className="admin-check"><input type="checkbox" checked={categoryForm.active} onChange={(event) => setCategoryForm({ ...categoryForm, active: event.target.checked })} /> Visible en la tienda</label>
              <div className="admin-form-actions"><button className="admin-primary" disabled={busy}><Plus size={16} /> Guardar categoría</button>{editing?.type === 'category' && <button type="button" className="admin-secondary" onClick={cancelEdit}>Cancelar</button>}</div>
            </form>
            <ul className="admin-list">{categories.map((category) => <li key={category.id}><span><strong>{category.name}</strong><small>{category.active ? 'Activa' : 'Oculta'}</small></span><button aria-label={`Editar ${category.name}`} onClick={() => beginEdit('category', category)}><Pencil size={16} /></button><button aria-label={`Eliminar ${category.name}`} onClick={() => deleteItem('category', category)}><Trash2 size={16} /></button></li>)}</ul>
          </section>

          <section className="admin-card">
            <h2>{editing?.type === 'product' ? 'Editar producto' : 'Nuevo producto'}</h2>
            <form className="admin-form" onSubmit={(event) => saveItem(event, 'product')}>
              <label>Nombre<input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
              <label>Slug<input value={productForm.slug} onChange={(event) => setProductForm({ ...productForm, slug: event.target.value })} placeholder="Se genera desde el nombre" /></label>
              <label>Precio (USD)<input type="number" min="0" step="0.01" required value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
              <label>Categoría<select value={productForm.category_id} onChange={(event) => setProductForm({ ...productForm, category_id: event.target.value })}><option value="">Sin categoría</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
              <label>Descripción<textarea value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
              <label>URL de imagen<input type="url" value={productForm.image_url} onChange={(event) => setProductForm({ ...productForm, image_url: event.target.value })} /></label>
              <label className="admin-check"><input type="checkbox" checked={productForm.active} onChange={(event) => setProductForm({ ...productForm, active: event.target.checked })} /> Visible en la tienda</label>
              <div className="admin-form-actions"><button className="admin-primary" disabled={busy}><Plus size={16} /> Guardar producto</button>{editing?.type === 'product' && <button type="button" className="admin-secondary" onClick={cancelEdit}>Cancelar</button>}</div>
            </form>
            <ul className="admin-list">{products.map((product) => <li key={product.id}><span><strong>{product.name}</strong><small>{product.categories?.name || 'Sin categoría'} · {product.active ? 'Activo' : 'Oculto'}</small></span><button aria-label={`Editar ${product.name}`} onClick={() => beginEdit('product', product)}><Pencil size={16} /></button><button aria-label={`Eliminar ${product.name}`} onClick={() => deleteItem('product', product)}><Trash2 size={16} /></button></li>)}</ul>
          </section>
        </div>
      </section>
    </main>
  );
}
