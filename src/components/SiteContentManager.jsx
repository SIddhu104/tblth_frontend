import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';

const PAGE_META = {
  about: { label: 'About Us', hint: 'Content shown on the public About page.' },
  terms: { label: 'Terms & Conditions', hint: 'Content shown on the Terms page.' },
  privacy: { label: 'Privacy Policy', hint: 'Content shown on the Privacy Policy page.' },
};

export default function SiteContentManager() {
  const [page, setPage] = useState('about');
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/site-content')
      .then(res => setDrafts(res.data || res))
      .catch(err => setError(err.message || 'Unable to load site content.'))
      .finally(() => setLoading(false));
  }, []);

  const current = drafts[page] || { title: PAGE_META[page].label, content: '' };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setNotice(''); setError('');
    try {
      const res = await apiRequest(`/api/admin/site-content/${page}`, {
        method: 'PUT', body: { title: current.title, content: current.content },
      });
      const saved = res.data || res;
      setDrafts(prev => ({ ...prev, [page]: saved }));
      setNotice(`${PAGE_META[page].label} updated successfully.`);
    } catch (err) { setError(err.message || 'Unable to save content.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-panel">Loading site content…</div>;
  return (
    <div className="admin-panel site-content-manager">
      <h2>Public website content</h2>
      <p>Edit About Us, Terms & Conditions, and Privacy Policy from here.</p>
      <div className="site-content-tabs">
        {Object.entries(PAGE_META).map(([key, meta]) => <button key={key} type="button" className={page === key ? 'active' : ''} onClick={() => { setPage(key); setNotice(''); setError(''); }}>{meta.label}</button>)}
      </div>
      <form onSubmit={save}>
        <label>Page title<input value={current.title || ''} onChange={e => setDrafts(prev => ({ ...prev, [page]: { ...current, title: e.target.value } }))} required /></label>
        <p className="site-content-hint">{PAGE_META[page].hint} Content is plain text; separate paragraphs with blank lines.</p>
        <label>Page content<textarea rows={18} value={current.content || ''} onChange={e => setDrafts(prev => ({ ...prev, [page]: { ...current, content: e.target.value } }))} required /></label>
        {notice && <div className="form-success">{notice}</div>}
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save page content'}</button>
      </form>
    </div>
  );
}
