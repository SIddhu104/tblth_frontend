import React, { useEffect, useState } from 'react';
import { CalendarClock, ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2, Video, X } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { connectLiveUpdates } from '../services/socket.js';
import '../styles/components/LiveClassesManager.css';

const blank = {
  title: '',
  description: '',
  startsAt: '',
  endsAt: '',
  meetingUrl: '',
  published: true,
  accessAudience: 'active_subscribers',
  allowedPlans: [],
};
const audienceLabels = {
  everyone: 'Everyone',
  registered: 'Registered students',
  active_subscribers: 'All active subscribers',
  membership_plans: 'Selected membership plans',
};
const localDateTime = value => {
  const date = new Date(value);
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function LiveClassesManager() {
  const [form, setForm] = useState(blank);
  const [sessions, setSessions] = useState([]);
  const [membershipPlans, setMembershipPlans] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      const response = await apiRequest('/api/admin/live-sessions');
      setSessions((response.data || response).sessions || []);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const loadMembershipPlans = async () => {
    try {
      const response = await apiRequest('/api/admin/plans');
      setMembershipPlans((response.data || response).plans || []);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    load();
    loadMembershipPlans();
    const socket = connectLiveUpdates();
    if (socket) socket.on('live-sessions:updated', load);
    return () => {
      if (socket) {
        socket.off('live-sessions:updated', load);
        socket.disconnect();
      }
    };
  }, []);

  const change = event => {
    const { name, type, checked, value } = event.target;
    setForm(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const edit = session => {
    setEditingId(session._id);
    setForm({
      title: session.title || '',
      description: session.description || '',
      startsAt: localDateTime(session.startsAt),
      endsAt: localDateTime(session.endsAt),
      meetingUrl: session.meetingUrl || '',
      published: session.published,
      accessAudience: session.accessAudience || 'active_subscribers',
      allowedPlans: (session.allowedPlans || []).map(plan => String(plan._id || plan)),
    });
    setError('');
    setNotice('');
  };

  const cancelEdit = () => {
    setEditingId('');
    setForm(blank);
    setError('');
    setNotice('');
  };

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      };
      const response = await apiRequest(
        editingId ? `/api/admin/live-sessions/${editingId}` : '/api/admin/live-sessions',
        { method: editingId ? 'PATCH' : 'POST', body: JSON.stringify(payload) },
      );
      setNotice(response.message || (editingId ? 'Live class updated.' : 'Live class scheduled.'));
      setEditingId('');
      setForm(blank);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async session => {
    try {
      await apiRequest(`/api/admin/live-sessions/${session._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !session.published }),
      });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const remove = async session => {
    if (!window.confirm(`Delete “${session.title}”?`)) return;
    try {
      await apiRequest(`/api/admin/live-sessions/${session._id}`, { method: 'DELETE' });
      if (editingId === session._id) cancelEdit();
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="live-admin-layout">
      <section className="admin-panel">
        <div className="admin-panel-title">
          <h2><Video size={19} /> {editingId ? 'Edit live class' : 'Schedule a live class'}</h2>
        </div>
        <p className="panel-help">
          Create a Google Meet, Zoom, or Microsoft Teams meeting first, then paste its HTTPS link.
          Screen sharing happens inside that meeting provider—not directly inside this website.
          Only students matching the access audience receive the meeting link.
        </p>
        <form className="admin-form live-session-form" onSubmit={submit}>
          <label>
            Class title
            <input name="title" required minLength="3" maxLength="160" value={form.title} onChange={change} placeholder="e.g. Live XAUUSD Market Analysis" />
          </label>
          <label>
            Description
            <textarea name="description" value={form.description} onChange={change} placeholder="Topics, preparation, or notes" />
          </label>
          <label>
            Meeting link
            <input name="meetingUrl" type="url" required value={form.meetingUrl} onChange={change} placeholder="https://meet.google.com/..." />
          </label>
          <div className="live-date-grid">
            <label>
              Start date &amp; time
              <input name="startsAt" type="datetime-local" required value={form.startsAt} onChange={change} />
            </label>
            <label>
              End date &amp; time
              <input name="endsAt" type="datetime-local" required value={form.endsAt} onChange={change} />
            </label>
          </div>
          <label>
            Access audience
            <select name="accessAudience" value={form.accessAudience} onChange={change}>
              <option value="everyone">Everyone</option>
              <option value="registered">Registered students</option>
              <option value="active_subscribers">All active subscribers</option>
              <option value="membership_plans">Selected membership plans only</option>
            </select>
          </label>
          {form.accessAudience === 'membership_plans' && (
            <fieldset className="plan-course-picker">
              <legend>Allowed membership plans</legend>
              {membershipPlans.map(plan => (
                <label key={plan._id}>
                  <input
                    type="checkbox"
                    checked={form.allowedPlans.includes(plan._id)}
                    onChange={event => setForm(current => ({
                      ...current,
                      allowedPlans: event.target.checked
                        ? [...current.allowedPlans, plan._id]
                        : current.allowedPlans.filter(id => id !== plan._id),
                    }))}
                  />
                  {plan.name}
                </label>
              ))}
              {!membershipPlans.length
                ? <p>No membership plans have been created.</p>
                : !form.allowedPlans.length && <small>Select at least one plan.</small>}
            </fieldset>
          )}
          <label className="check-line">
            <input name="published" type="checkbox" checked={form.published} onChange={change} />
            Publish to student dashboard immediately
          </label>
          {error && <p className="live-message error">{error}</p>}
          {notice && <p className="live-message success">{notice}</p>}
          <div className="live-form-actions">
            <button
              className="btn btn-gold"
              disabled={busy || (form.accessAudience === 'membership_plans' && !form.allowedPlans.length)}
            >
              <Plus size={16} />{busy ? 'Saving…' : editingId ? 'Save live class' : 'Schedule live class'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={cancelEdit}>
                <X size={15} /> Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-title">
          <h2><CalendarClock size={19} /> Scheduled classes · {sessions.length}</h2>
        </div>
        {!sessions.length ? (
          <div className="empty-panel">No live classes scheduled yet. Create one using the form.</div>
        ) : (
          <div className="live-session-list">
            {sessions.map(session => (
              <article className="live-session-row" key={session._id}>
                <div className="live-session-icon"><Video size={19} /></div>
                <div className="live-session-info">
                  <b>{session.title}</b>
                  <span>{new Date(session.startsAt).toLocaleString()} – {new Date(session.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <small>{session.published ? 'Visible to students' : 'Hidden from students'} · {session.status}</small>
                  <small>
                    Access: {audienceLabels[session.accessAudience] || audienceLabels.active_subscribers}
                    {session.accessAudience === 'membership_plans' && session.allowedPlans?.length
                      ? ` · ${session.allowedPlans.map(plan => plan.name || 'Membership plan').join(', ')}`
                      : ''}
                  </small>
                  <a href={session.meetingUrl} target="_blank" rel="noreferrer">Test meeting link <ExternalLink size={13} /></a>
                </div>
                <div className="live-session-actions">
                  <button type="button" onClick={() => edit(session)} title="Edit live class"><Pencil size={16} /></button>
                  <button type="button" onClick={() => toggle(session)} title={session.published ? 'Hide from students' : 'Publish to students'}>{session.published ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  <button type="button" className="danger" onClick={() => remove(session)} title="Delete class"><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
