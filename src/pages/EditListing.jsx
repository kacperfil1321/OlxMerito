import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function EditListing() {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    checkUserAndFetchData();
  }, [id]);

  const checkUserAndFetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/login');
      return;
    }

    // Fetch categories
    const { data: catData } = await supabase.from('categories').select('*');
    if (catData) setCategories(catData);

    // Fetch listing data
    const { data: listingData, error: listingError } = await supabase
      .from('listings')
      .select('*')
      .eq('id', id)
      .single();

    if (listingError || !listingData) {
      setError('Nie znaleziono ogłoszenia lub nie masz do niego dostępu.');
    } else {
      // Sprawdzamy czy to jest ogłoszenie tego użytkownika
      if (listingData.user_id !== session.user.id) {
        setError('Brak uprawnień do edycji tego ogłoszenia.');
      } else {
        setTitle(listingData.title);
        setDescription(listingData.description);
        setPrice(listingData.price);
        setCategoryId(listingData.category_id);
      }
    }
    
    setFetching(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: updateError } = await supabase
      .from('listings')
      .update({
        title,
        description,
        price: parseFloat(price),
        category_id: parseInt(categoryId),
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (updateError) {
      setError(updateError.message);
    } else {
      navigate('/');
    }
    
    setLoading(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Czy na pewno chcesz usunąć to ogłoszenie? Tej operacji nie można cofnąć.')) {
      setLoading(true);
      const { error: deleteError } = await supabase
        .from('listings')
        .delete()
        .eq('id', id);

      if (deleteError) {
        setError(deleteError.message);
        setLoading(false);
      } else {
        navigate('/');
      }
    }
  };

  if (fetching) {
    return <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>Ładowanie danych...</div>;
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="auth-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2>Edytuj ogłoszenie</h2>
        <p className="auth-subtitle">Zaktualizuj informacje o swoim przedmiocie</p>

        {error ? (
           <div className="auth-error">{error}</div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="title">Tytuł ogłoszenia</label>
              <input 
                type="text" 
                id="title" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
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

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="btn-primary auth-submit" style={{ marginTop: 0, flex: 1 }} disabled={loading}>
                {loading ? 'Zapisywanie...' : 'Zapisz zmiany'}
              </button>
              
              <button 
                type="button" 
                onClick={handleDelete} 
                className="btn-secondary" 
                style={{ flex: 1, borderColor: 'rgba(239, 68, 68, 0.3)', color: '#ef4444' }} 
                disabled={loading}
              >
                Usuń ogłoszenie
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
