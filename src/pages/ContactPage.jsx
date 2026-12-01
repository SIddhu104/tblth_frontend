import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import '../styles/pages/ContactPage.css';

const OFFICIAL_CONTACT_EMAIL = 'tradebeliketrojanshorse@gmail.com';
const initialForm = { fullName: '', email: '', subject: '', message: '' };

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const payload = { ...form };
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setSuccess('Your message has been sent. We will get back to you within 1–2 business days.');
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError.message || 'Unable to send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const updateField = event => {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  };

  return (
    <div className="content-page contact-page">
      <section className="page-hero">
        <div className="page-hero-glow" />
        <div className="eyebrow"><i /> GET IN TOUCH</div>
        <h1>We’re here to <em>help.</em></h1>
        <p>Have a question about courses, memberships, or the academy? Send us a message and our team will get back to you.</p>
      </section>

      <section className="section contact-content">
        <aside className="contact-details">
          <div className="contact-detail-card">
            <Mail size={19} />
            <div>
              <h2>Email the academy</h2>
              <a href={`mailto:${OFFICIAL_CONTACT_EMAIL}`}>{OFFICIAL_CONTACT_EMAIL}</a>
            </div>
          </div>
          <div className="contact-detail-card">
            <MessageSquare size={19} />
            <div>
              <h2>What to expect</h2>
              <p>We aim to respond within 1–2 business days. Please don’t include passwords or payment card details.</p>
            </div>
          </div>
          <p className="contact-disclaimer">We provide education, not personalised trading advice or investment recommendations.</p>
        </aside>

        <form className="contact-form-card" onSubmit={submit}>
          <span className="eyebrow"><i /> CONTACT SUPPORT</span>
          <h2>Send us a message</h2>
          <label>
            Your name
            <input name="fullName" required minLength="2" maxLength="100" value={form.fullName} onChange={updateField} autoComplete="name" />
          </label>
          <label>
            Email address
            <input name="email" type="email" required value={form.email} onChange={updateField} autoComplete="email" />
          </label>
          <label>
            Subject
            <input name="subject" required minLength="3" maxLength="200" value={form.subject} onChange={updateField} />
          </label>
          <label>
            Your question
            <textarea name="message" required minLength="10" maxLength="5000" rows="6" value={form.message} onChange={updateField} />
          </label>
          {error && <div className="contact-feedback contact-feedback-error" role="alert">{error}</div>}
          {success && <div className="contact-feedback contact-feedback-success" role="status">{success}</div>}
          <button className="btn btn-gold" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send message'} <Send size={15} />
          </button>
          <p className="contact-email-note">Prefer email? <a href={`mailto:${OFFICIAL_CONTACT_EMAIL}`}>Write to us directly</a>.</p>
        </form>
      </section>
    </div>
  );
}
