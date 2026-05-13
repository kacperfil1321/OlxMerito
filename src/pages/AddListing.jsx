import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function AddListing() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/login');
    }
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setError('Musisz być zalogowany, aby dodać ogłoszenie.');
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from('listings').insert([
      {
        title,
        description,
        price: parseFloat(price),
        category_id: parseInt(categoryId),
        user_id: user.id
      }
    ]);

    if (insertError) {
      setError(insertError.message);
    } else {
      // Analytics: Conversion tracking for adding a listing
      if (window.dataLayer) {
        window.dataLayer.push({
          event: 'add_listing_success',
          category_id: parseInt(categoryId),
          price: parseFloat(price)
        });
      }
      navigate('/');
    }
    
    setLoading(false);
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="auth-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2>Dodaj ogłoszenie</h2>
        <p className="auth-subtitle">Wypełnij formularz, aby wystawić przedmiot</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="title">Tytuł ogłoszenia</label>
            <input 
              type="text" 
              id="title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="np. Podręcznik do Matematyki"
              required 
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Cena (zł)</label>
              <input 
                type="number" 
                id="price" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Kategoria</label>
              <select 
                id="category" 
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-color)',
                  border: '1px solid var(--border-color)',
                  color: 'white',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem',
                  outline: 'none'
                }}
              >
                <option value="" disabled>Wybierz kategorię</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Opis</label>
            <textarea 
              id="description" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opisz dokładnie swój przedmiot..."
              required
              rows="5"
              style={{
                width: '100%',
                backgroundColor: 'var(--bg-color)',
                border: '1px solid var(--border-color)',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                fontSize: '0.95rem',
                resize: 'vertical',
                outline: 'none'
              }}
            />
          </div>

          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? 'Dodawanie...' : 'Dodaj ogłoszenie'}
          </button>
        </form>
      </div>
    </div>
  );
}
