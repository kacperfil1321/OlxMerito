import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    checkUser();
    fetchCategories();
    fetchListings('');

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUser(session?.user || null);
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  };

  const fetchListings = async (categoryId) => {
    setLoading(true);
    let query = supabase
      .from('listings')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data: listingsData, error } = await query;
    
    if (listingsData && listingsData.length > 0) {
      const userIds = [...new Set(listingsData.map(l => l.user_id))];
      
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, first_name, email')
        .in('id', userIds);
        
      const combined = listingsData.map(listing => ({
        ...listing,
        profiles: profilesData?.find(p => p.id === listing.user_id) || null
      }));
      
      setListings(combined);
    } else {
      setListings([]);
    }
    setLoading(false);
  };

  const handleCategoryChange = (e) => {
    const catId = e.target.value;
    setSelectedCategory(catId);
    fetchListings(catId);
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="section-header" style={{ marginTop: '0', marginBottom: '2rem' }}>
        <h2>Wszystkie ogłoszenia</h2>
        
        <select 
          value={selectedCategory} 
          onChange={handleCategoryChange}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            outline: 'none',
            fontSize: '0.9rem'
          }}
        >
          <option value="">Wszystkie kategorie</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Ładowanie ogłoszeń...
        </div>
      ) : listings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-surface)', borderRadius: '1rem' }}>
          Brak ogłoszeń w tej kategorii.
        </div>
      ) : (
        <div className="listings-grid">
          {listings.map(listing => (
            <div key={listing.id} className="listing-card">
              <div className="listing-image-placeholder"></div>
              <div className="listing-content">
                <div className="listing-category">{listing.categories?.name || 'Inne'}</div>
                <h3 className="listing-title">{listing.title}</h3>
                
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Wystawia: <strong style={{ color: 'white' }}>{listing.profiles?.first_name || 'Anonim'}</strong><br />
                  Kontakt: {listing.profiles?.email || 'Brak emaila'}
                </div>

                <p className="listing-price">{listing.price.toFixed(2)} zł</p>
                
                {currentUser && currentUser.id === listing.user_id && (
                  <Link to={`/edit-listing/${listing.id}`} className="listing-edit-link">Edytuj swoje ogłoszenie</Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
