import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { subscribeToApiRequests } from '../services/api.js';

export default function GlobalLoadingBar() {
  const { pathname } = useLocation();
  const [requestsPending, setRequestsPending] = useState(false);
  const [routePending, setRoutePending] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => subscribeToApiRequests(setRequestsPending), []);

  useEffect(() => {
    setRoutePending(true);
    const timer = window.setTimeout(() => setRoutePending(false), 250);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setVisible(requestsPending || routePending),
      requestsPending || routePending ? 80 : 250
    );
    return () => window.clearTimeout(timer);
  }, [requestsPending, routePending]);

  return (
    <div
      className={`global-loading-bar${visible ? ' is-visible' : ''}`}
      role="progressbar"
      aria-label="Loading page content"
      aria-valuetext="Loading"
      aria-hidden={!visible}
    >
      <span />
    </div>
  );
}
