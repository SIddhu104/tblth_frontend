import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getVerifiedAuthSession } from '../services/api.js';

export default function RequireLogin({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState('');
  const redirectStarted = useRef(false);

  useEffect(() => {
    let active = true;
    getVerifiedAuthSession()
      .then(session => {
        if (!active) return;
        setStatus(session?.user ? 'authenticated' : 'unauthenticated');
      })
      .catch(requestError => {
        if (!active) return;
        setError(requestError.message);
        setStatus('error');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (status !== 'unauthenticated' || redirectStarted.current) return;
    redirectStarted.current = true;
    navigate('/login', {
      replace: true,
      state: { from: `${location.pathname}${location.search}${location.hash}` },
    });
  }, [location.hash, location.pathname, location.search, navigate, status]);

  if (status === 'checking') return <main className="admin-access-check">Verifying your account…</main>;
  if (status === 'unauthenticated') return <main className="admin-access-check">Redirecting to sign in…</main>;
  if (status === 'error') {
    return <main className="admin-access-check" role="alert">Unable to verify your account: {error}</main>;
  }
  return children;
}
