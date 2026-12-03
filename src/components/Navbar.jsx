import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import Logo from './Logo.jsx';
import { getCachedUser, getVerifiedAuthSession, signOut } from '../services/api.js';
import '../styles/components/Navbar.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const syncUser = () => setUser(getCachedUser());
    window.addEventListener('tblth:auth-changed', syncUser);
    getVerifiedAuthSession()
      .then(session => { if (active) setUser(session?.user || null); })
      .catch(() => { if (active) setUser(null); });
    return () => {
      active = false;
      window.removeEventListener('tblth:auth-changed', syncUser);
    };
  }, []);

  const logout = async () => { await signOut(); setOpen(false); navigate('/'); window.location.reload(); };

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Logo />
        <nav className={`nav-links ${open ? 'nav-open' : ''}`}>
          <a href="/#features" onClick={() => setOpen(false)}>Home</a>
          <NavLink to="/lectures" onClick={() => setOpen(false)}>Learning</NavLink>
          <NavLink to="/videos" onClick={() => setOpen(false)}>YouTube videos</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          {user
            ? <Link className="nav-mobile-account" to={user.role === 'student' ? '/dashboard' : '/admin'} onClick={() => setOpen(false)}>My account <ArrowUpRight size={14}/></Link>
            : <Link className="nav-mobile-account" to="/login" onClick={() => setOpen(false)}>Log in</Link>
          }
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link className="nav-login" to={user.role === 'student' ? '/dashboard' : '/admin'}>
                {user.role === 'student' ? 'Dashboard' : 'Admin'}
              </Link>
              <button type="button" className="nav-login nav-logout" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="nav-login" to="/login">Log in</Link>
              <Link className="nav-signup" to="/signup">Join academy <ArrowUpRight size={14}/></Link>
            </>
          )}
        </div>

        <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}

