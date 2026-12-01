import { useMemo, useState } from 'react';
import { Mail, Send, Search, Plus, X, UserRound, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import '../styles/pages/AdminPage.css';

const OFFICIAL_CONTACT_EMAIL = 'tradebeliketrojanshorse@gmail.com';

export default function ContactInbox({ messages, onRefresh }) {
  const [drafts, setDrafts] = useState({});
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [composeOpen, setComposeOpen] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState('');
  const [recipientResults, setRecipientResults] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [compose, setCompose] = useState({ subject: '', message: '' });
  const [composeBusy, setComposeBusy] = useState(false);

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return messages;
    return messages.filter(contact => [
      contact.fullName, contact.email, contact.mobile, contact.subject,
      contact.message, contact.status,
      ...(contact.replies || []).flatMap(reply => [reply.subject, reply.message]),
    ].some(value => String(value || '').toLowerCase().includes(query)));
  }, [messages, search]);

  const sendReply = async (event, contact) => {
    event.preventDefault();
    const message = (drafts[contact._id] || '').trim();
    if (!message) return;
    setBusyId(contact._id);
    setFeedback({ type: '', message: '' });
    try {
      await apiRequest(`/api/admin/contact-messages/${contact._id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      setDrafts(current => ({ ...current, [contact._id]: '' }));
      setFeedback({ type: 'success', message: `Reply sent to ${contact.email}.` });
      await onRefresh();
    } catch (error) {
      setFeedback({ type: 'error', message: `Could not send reply: ${error.message}` });
    } finally {
      setBusyId('');
    }
  };

  const deleteContact = async contact => {
    const confirmed = window.confirm(
      `Permanently delete the message from ${contact.fullName || contact.email}? This also deletes its saved replies and cannot be undone.`
    );
    if (!confirmed) return;
    setBusyId(contact._id);
    setFeedback({ type: '', message: '' });
    try {
      const response = await apiRequest(`/api/admin/contact-messages/${contact._id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', message: response.message || 'Contact message deleted.' });
      await onRefresh();
    } catch (error) {
      setFeedback({ type: 'error', message: `Could not delete message: ${error.message}` });
    } finally {
      setBusyId('');
    }
  };

  const searchRecipients = async value => {
    setRecipientSearch(value);
    setSelectedRecipient(null);
    if (value.trim().length < 2) { setRecipientResults([]); return; }
    try {
      const response = await apiRequest(`/api/admin/users?search=${encodeURIComponent(value.trim())}&limit=10`);
      const data = response.data || response;
      setRecipientResults(data.users || []);
    } catch (error) {
      setFeedback({ type: 'error', message: `Could not search registered users: ${error.message}` });
    }
  };

  const sendNewEmail = async event => {
    event.preventDefault();
    if (!selectedRecipient || !compose.subject.trim() || !compose.message.trim()) return;
    setComposeBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await apiRequest('/api/admin/emails/send', {
        method: 'POST',
        body: JSON.stringify({ email: selectedRecipient.email, subject: compose.subject.trim(), message: compose.message.trim() }),
      });
      setFeedback({ type: 'success', message: `Email sent to ${selectedRecipient.email}.` });
      setCompose({ subject: '', message: '' });
      setRecipientSearch(''); setRecipientResults([]); setSelectedRecipient(null); setComposeOpen(false);
    } catch (error) {
      setFeedback({ type: 'error', message: `Could not send email: ${error.message}` });
    } finally { setComposeBusy(false); }
  };

  return (
    <div className="contact-inbox">
      <div className="contact-inbox-heading"><p className="contact-inbox-sender"><Mail size={15}/> Emails are sent from {OFFICIAL_CONTACT_EMAIL}. You can start a new email to any registered user from this inbox.</p><button type="button" className="btn btn-gold" onClick={() => setComposeOpen(true)}><Plus size={16}/> Compose email</button></div>
      <div className="contact-inbox-toolbar">
        <label className="contact-inbox-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search inbox by student, email, subject or message…" aria-label="Search contact inbox" />
          {search && <button type="button" className="contact-inbox-clear" onClick={() => setSearch('')}>Clear</button>}
        </label>
        <span className="contact-inbox-count">{filteredMessages.length} of {messages.length} messages</span>
      </div>
      {feedback.message && (
        <div className={feedback.type === 'error' ? 'form-error' : 'form-success'} role={feedback.type === 'error' ? 'alert' : 'status'}>
          {feedback.message}
        </div>
      )}
      {composeOpen && (
        <div className="contact-compose-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setComposeOpen(false); }}>
          <section className="contact-compose-modal" role="dialog" aria-modal="true" aria-labelledby="contact-compose-title">
            <header><div><h3 id="contact-compose-title">Compose email</h3><p>Send directly from the academy website.</p></div><button type="button" className="contact-compose-close" aria-label="Close compose email" onClick={() => setComposeOpen(false)}><X size={18}/></button></header>
            <form className="contact-compose-form" onSubmit={sendNewEmail}>
              <label>Registered student or user<input value={recipientSearch} onChange={event => searchRecipients(event.target.value)} placeholder="Search by name or email…" autoComplete="off" required /></label>
              {!selectedRecipient && recipientResults.length > 0 && <div className="contact-recipient-results">{recipientResults.map(person => <button type="button" key={person._id} onClick={() => { setSelectedRecipient(person); setRecipientSearch(`${person.fullName || 'User'} <${person.email}>`); setRecipientResults([]); }}><UserRound size={16}/><span><strong>{person.fullName || 'User'}</strong><small>{person.email}{person.role ? ` · ${person.role}` : ''}</small></span></button>)}</div>}
              {selectedRecipient && <p className="contact-selected-recipient">To: {selectedRecipient.fullName || 'User'} · {selectedRecipient.email}</p>}
              <label>Subject<input required maxLength="180" value={compose.subject} onChange={event => setCompose(current => ({ ...current, subject: event.target.value }))} placeholder="Email subject" /></label>
              <label>Message<textarea required maxLength="10000" rows="7" value={compose.message} onChange={event => setCompose(current => ({ ...current, message: event.target.value }))} placeholder="Write your email…" /></label>
              <footer><button type="button" className="btn btn-outline" onClick={() => setComposeOpen(false)}>Cancel</button><button type="submit" className="btn btn-gold" disabled={composeBusy || !selectedRecipient || !compose.subject.trim() || !compose.message.trim()}><Send size={15}/>{composeBusy ? 'Sending…' : 'Send email'}</button></footer>
            </form>
          </section>
        </div>
      )}
      {!filteredMessages.length ? (
        <div className="empty-panel compact-empty">{messages.length ? 'No inbox messages match your search.' : 'No contact messages have been received.'}</div>
      ) : filteredMessages.map(contact => (
        <article className="contact-inbox-card" key={contact._id}>
          <header className="contact-inbox-header">
            <div>
              <h3>{contact.fullName || 'Name not provided'}</h3>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              {contact.mobile && <small>{contact.mobile}</small>}
              <button type="button" className="btn btn-outline contact-new-email" onClick={() => { setComposeOpen(true); setSelectedRecipient({ _id: contact._id, fullName: contact.fullName, email: contact.email }); setRecipientSearch(`${contact.fullName || ''} <${contact.email}>`); setCompose(current => ({ ...current, subject: current.subject || `A message from TBLTH Academy` })); }}><Mail size={14}/> Compose in website</button>
            </div>
            <div className="contact-inbox-meta">
              <span className={`contact-status contact-status-${contact.status}`}>{contact.status?.replace('_', ' ') || 'pending'}</span>
              <time dateTime={contact.createdAt}>{contact.createdAt ? new Date(contact.createdAt).toLocaleString() : 'Date unavailable'}</time>
              <button type="button" className="contact-delete-button" disabled={busyId === contact._id} onClick={() => deleteContact(contact)} aria-label={`Delete message from ${contact.fullName || contact.email}`} title="Permanently delete message and replies"><Trash2 size={15}/><span>{busyId === contact._id ? 'Working…' : 'Delete'}</span></button>
            </div>
          </header>
          <h4>{contact.subject}</h4>
          <p className="contact-inbox-message">{contact.message}</p>
          {!!contact.replies?.length && (
            <div className="contact-inbox-replies">
              <h4>Sent replies</h4>
              {contact.replies.map((reply, index) => (
                <article className="contact-inbox-reply" key={`${reply._id || reply.sentAt}-${index}`}>
                  {reply.subject && <strong>{reply.subject}</strong>}
                  <p>{reply.message}</p>
                  <small>{reply.sentBy?.fullName || 'Admin'} · {reply.sentAt ? new Date(reply.sentAt).toLocaleString() : ''}</small>
                </article>
              ))}
            </div>
          )}
          <form className="contact-inbox-reply-form" onSubmit={event => sendReply(event, contact)}>
            <label htmlFor={`contact-reply-${contact._id}`}>Reply by email</label>
            <textarea
              id={`contact-reply-${contact._id}`}
              required
              maxLength="5000"
              value={drafts[contact._id] || ''}
              onChange={event => setDrafts(current => ({ ...current, [contact._id]: event.target.value }))}
              placeholder={`Write a reply to ${contact.fullName || 'this person'}…`}
            />
            <button className="btn btn-gold" type="submit" disabled={busyId === contact._id || !drafts[contact._id]?.trim()}>
              <Send size={15}/>{busyId === contact._id ? 'Sending…' : 'Send reply'}
            </button>
          </form>
        </article>
      ))}
    </div>
  );
}
