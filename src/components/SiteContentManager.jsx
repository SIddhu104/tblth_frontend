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
  const [uploadingOwner, setUploadingOwner] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/site-content')
      .then(res => setDrafts(res.data || res))
      .catch(err => setError(err.message || 'Unable to load site content.'))
      .finally(() => setLoading(false));
  }, []);

  const current = drafts[page] || { title: PAGE_META[page].label, content: '' };
  const updateOwner = (ownerId, field, value) => {
    setDrafts(prev => {
      const about = prev.about || current;
      return {
        ...prev,
        about: {
          ...about,
          owners: (about.owners || []).map(owner =>
            owner.id === ownerId ? { ...owner, [field]: value } : owner,
          ),
        },
      };
    });
  };
  const addOwner = () => {
    const id = `owner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setDrafts(prev => {
      const about = prev.about || current;
      return {
        ...prev,
        about: {
          ...about,
          owners: [...(about.owners || []), {
            id,
            name: '',
            role: '',
            bio: '',
            image: { url: '' },
          }],
        },
      };
    });
    setNotice('');
    setError('');
  };
  const removeOwner = owner => {
    if (!window.confirm(`Remove ${owner.name || 'this owner'} from the About page? Save the page to confirm removal.`)) return;
    setDrafts(prev => {
      const about = prev.about || current;
      return {
        ...prev,
        about: { ...about, owners: (about.owners || []).filter(item => item.id !== owner.id) },
      };
    });
    setNotice('Owner removed from the draft. Save the page to apply this change.');
    setError('');
  };
  const uploadOwnerImage = async (owner, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Owner photos must be 5 MB or smaller.');
      return;
    }
    if (owner.name.trim().length < 2) {
      setError('Enter the owner name and save the page before uploading a photo.');
      return;
    }
    setUploadingOwner(owner.id);
    setNotice('');
    setError('');
    try {
      const body = new FormData();
      body.append('image', file);
      const response = await apiRequest(`/api/admin/site-content/about/owners/${owner.id}/image`, {
        method: 'POST',
        body,
      });
      const saved = response.data || response;
      setDrafts(prev => ({ ...prev, about: { ...prev.about, ...saved } }));
      setNotice(`${owner.name}'s photo uploaded.`);
    } catch (err) {
      setError(err.message || 'Unable to upload owner photo.');
    } finally {
      setUploadingOwner('');
    }
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setNotice(''); setError('');
    try {
      const res = await apiRequest(`/api/admin/site-content/${page}`, {
        method: 'PUT',
        body: {
          title: current.title,
          content: current.content,
          ...(page === 'about' ? { owners: current.owners || [] } : {}),
        },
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
        <label>Page content<textarea rows={18} value={current.content || ''} onChange={e => setDrafts(prev => ({ ...prev, [page]: { ...current, content: e.target.value } }))} required={page !== 'about'} /></label>
        {page === 'about' && (
          <section className="site-content-founder-images" aria-labelledby="founder-images-heading">
            <div>
              <h3 id="founder-images-heading">Owners and founders</h3>
              <p>Add, edit, or remove owner profiles. Save profile details before uploading a portrait.</p>
            </div>
            <div className="site-content-founder-grid">
              {(current.owners || []).map(owner => (
                <div className="site-content-owner-field" key={owner.id}>
                  {owner.image?.url ? (
                    <img src={owner.image.url} alt={`${owner.name || 'Owner'} portrait preview`} />
                  ) : (
                    <div className="site-content-founder-placeholder" aria-hidden="true">
                      {(owner.name || '?').trim().charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="site-content-owner-fields">
                    <label>
                      Owner name
                      <input
                        value={owner.name}
                        minLength="2"
                        maxLength="100"
                        onChange={event => updateOwner(owner.id, 'name', event.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Role
                      <input
                        value={owner.role || ''}
                        maxLength="120"
                        onChange={event => updateOwner(owner.id, 'role', event.target.value)}
                      />
                    </label>
                    <label>
                      Owner story
                      <textarea
                        rows={5}
                        value={owner.bio || ''}
                        maxLength="5000"
                        onChange={event => updateOwner(owner.id, 'bio', event.target.value)}
                      />
                    </label>
                    <label className="site-content-upload-button">
                      {uploadingOwner === owner.id ? 'Uploading…' : 'Upload / replace portrait'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={Boolean(uploadingOwner) || saving}
                        onChange={event => {
                          const file = event.target.files?.[0];
                          event.target.value = '';
                          uploadOwnerImage(owner, file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="site-content-remove-owner"
                      disabled={saving || Boolean(uploadingOwner)}
                      onClick={() => removeOwner(owner)}
                    >
                      Remove owner
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="site-content-add-owner" onClick={addOwner} disabled={(current.owners || []).length >= 10 || saving}>
              Add owner
            </button>
          </section>
        )}
        {notice && <div className="form-success">{notice}</div>}
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save page content'}</button>
      </form>
    </div>
  );
}
