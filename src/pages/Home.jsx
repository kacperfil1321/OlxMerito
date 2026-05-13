import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    checkUser();
    fetchCategories();
    fetchListings(null);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  };

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUser(session?.user || null);
  };

  const fetchListings = async (categoryId) => {
    setLoading(true);
    let query = supabase
      .from('listings')
      .select('*, categories(name)')
      .order('created_at', { ascending: false })
      .limit(6);
      
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }
      
    const { data: listingsData, error } = await query;
      
    if (listingsData && listingsData.length > 0) {
      // Wyciągnijmy unikalne ID użytkowników
      const userIds = [...new Set(listingsData.map(l => l.user_id))];
      
      // Pobierzmy ich profile
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, first_name, email')
        .in('id', userIds);
        
      // Połączmy te dane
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

  return (
    <main>
      <section className="hero">
        <div className="hero-pill">
          Giełda dla studentów Merito
        </div>
        <h1>
          Kupuj i sprzedawaj <br />
          <span className="highlight">wśród studentów</span>
        </h1>
        <p>
          Dołącz do społeczności studenckiej — znajdź użyteczne rzeczy po świetnych cenach lub sprzedaj to, czego już nie potrzebujesz.
        </p>
        <div className="hero-buttons">
          <Link to="/ogloszenia" className="btn-primary">
            Przeglądaj ogłoszenia <ArrowRight size={18} />
          </Link>
          <Link to="/add-listing" className="btn-secondary" style={{ display: 'flex', alignItems: 'center' }}>
            Dodaj ogłoszenie
          </Link>
        </div>
      </section>

      <div className="container">
        <section>
          <div className="section-header">
            <h2>Kategorie</h2>
            <Link to="/ogloszenia" className="view-all">Zobacz wszystkie <ArrowRight size={16} /></Link>
          </div>
          <div className="categories-list">
            <button 
              className={`category-pill ${selectedCategory === null ? 'active' : ''}`}
              onClick={() => { setSelectedCategory(null); fetchListings(null); }}
            >
              Wszystkie
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id} 
                className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => { setSelectedCategory(cat.id); fetchListings(cat.id); }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="section-header">
            <h2>Najnowsze ogłoszenia</h2>
            <Link to="/ogloszenia" className="view-all">Wszystkie ogłoszenia <ArrowRight size={16} /></Link>
          </div>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              Ładowanie ogłoszeń...
            </div>
          ) : listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-surface)', borderRadius: '1rem' }}>
              Brak ogłoszeń. Bądź pierwszą osobą, która coś wystawi!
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

          <div className="cta-card">
            <h2>Masz coś do sprzedania?</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Wystaw swoje przedmioty lub usługi w kilka minut.
            </p>
            <Link to="/add-listing" className="btn-primary" style={{ margin: '0 auto', display: 'inline-block', textDecoration: 'none' }}>
              Dodaj ogłoszenie za darmo
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
