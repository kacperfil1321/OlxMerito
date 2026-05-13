import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Rejestracja użytkownika
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      // Jeśli rejestracja powiodła się, utwórz profil w tabeli 'profiles'
      const { error: profileError } = await supabase.from('profiles').insert([
        { 
          id: data.user.id, 
          first_name: firstName, 
          last_name: lastName,
          email: email
        }
      ]);

      if (profileError) {
        console.error("Błąd podczas tworzenia profilu:", profileError.message);
      } else {
        // Analytics: Conversion tracking for successful registration
        if (window.dataLayer) {
          window.dataLayer.push({
            event: 'register_success',
            user_id: data.user.id
          });
        }
      }
      
      navigate('/');
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Zarejestruj się</h2>
        <p className="auth-subtitle">Dołącz do studenckiej społeczności Merito OLX</p>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Imię</label>
              <input 
                type="text" 
                id="firstName" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jan"
                required 
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="lastName">Nazwisko</label>
              <input 
                type="text" 
                id="lastName" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Kowalski"
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Adres E-mail</label>
            <input 
              type="email" 
              id="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@merito.pl"
              required 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Hasło</label>
            <input 
              type="password" 
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 znaków"
              required 
              minLength="6"
            />
          </div>
          
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? 'Rejestracja...' : 'Utwórz konto'}
          </button>
        </form>
        
        <p className="auth-footer">
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </p>
      </div>
    </div>
  );
}
