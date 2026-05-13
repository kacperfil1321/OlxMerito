import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-left" style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
        <Link to="/" className="logo">
          <span className="logo-merito">Merito</span>
          <span className="logo-olx">OLX</span>
        </Link>
        
        <ul className="nav-links">
          <li><Link to="/" className="nav-link active">Strona Główna</Link></li>
          <li><Link to="/ogloszenia" className="nav-link">Ogłoszenia</Link></li>
        </ul>
      </div>
      
      <div className="auth-buttons">
        {user ? (
          <>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {user.email}
            </span>
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
              Wyloguj się
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-login">Zaloguj się</Link>
            <Link to="/register" className="btn-register">Zarejestruj się</Link>
          </>
        )}
      </div>
    </nav>
  );
}
