import { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, UserRound, X, Mail, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { apiRequest } from '../services/api.js';

const blank = { fullName: '', email: '', mobile: '', password: '' };

export default function StudentManager({ students = [], busy, onRefresh, includeDeleted = false, onToggleDeleted = () => {} }) {
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [verificationSending, setVerificationSending] = useState(null);
  const [query, setQuery] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => students.filter(s => {
    const q = query.trim().toLowerCase();
    const matches = !q || [s.fullName, s.email, s.mobile, s.studentId].some(v => String(v || '').toLowerCase().includes(q));
    const verifiedMatch = verifiedFilter === 'all' || (verifiedFilter === 'verified') === Boolean(s.isEmailVerified);
    let statusMatch = true;
    if (statusFilter === 'active') statusMatch = Boolean(s.isActive) && !s.isDeleted;
    else if (statusFilter === 'disabled') statusMatch = !s.isActive && !s.isDeleted;
    else if (statusFilter === 'deleted') statusMatch = Boolean(s.isDeleted);
    return matches && verifiedMatch && statusMatch;
  }), [students, query, verifiedFilter, statusFilter]);

  const openCreate = () => { setEditing(null); setForm(blank); setError(''); setNotice(''); setModalOpen(true); };
  const startEdit = student => { setEditing(student._id); setForm({ fullName: student.fullName || '', email: student.email || '', mobile: student.mobile || '', password: '' }); setError(''); setNotice(''); setModalOpen(true); };
  const close = () => { setModalOpen(false); setEditing(null); setForm(blank); setError(''); };

  const submit = async event => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      if (editing) {
        const payload = { fullName: form.fullName, email: form.email, mobile: form.mobile };
        if (form.password) payload.password = form.password;
        await apiRequest(`/api/admin/users/${editing}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setNotice('Student details updated.');
      } else {
        await apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(form) });
        setNotice('Student account created.');
      }
      close(); await onRefresh();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const toggleStatus = async student => {
    try {
      await apiRequest(`/api/admin/users/${student._id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !student.isActive }) });
      await onRefresh();
    } catch (e) { setError(e.message); }
  };

  const sendVerification = async student => {
    if (student.isEmailVerified) return;
    setError(''); setNotice(''); setVerificationSending(student._id);
    try {
      const result = await apiRequest(`/api/admin/users/${student._id}/send-verification`, { method: 'POST' });
      setNotice(result.message || `Verification email sent to ${student.email}.`);
    } catch (e) { setError(e.message); }
    finally { setVerificationSending(null); }
  };

  const remove = async student => {
    if (!window.confirm(`Move ${student.fullName} (${student.email}) to Deleted Accounts? Their data and payment history will be retained and the account can be restored.`)) return;
    try {
      await apiRequest(`/api/admin/users/${student._id}`, { method: 'DELETE' });
      setNotice('Student moved to Deleted Accounts.');
      await onRefresh();
    } catch (e) { setError(e.message); }
  };

  const restore = async student => {
    if (!window.confirm(`Restore ${student.fullName}'s account back to Active? They will be able to log in again.`)) return;
    setRestoringId(student._id);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/api/admin/users/${student._id}/restore`, { method: 'POST' });
      setNotice(res.message || `Student account for ${student.fullName} has been restored back to active.`);
      await onRefresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="student-manager">
      <section className="admin-panel student-table-panel">
        <div className="student-table-toolbar">
          <div>
            <div className="admin-panel-title">
              <h2>{includeDeleted ? 'Deleted student accounts' : 'Student accounts'} · {students.length}</h2>
            </div>
            <p className="panel-help">
              {includeDeleted
                ? 'These accounts were deactivated or deleted. Click "Restore to Active" to reactivate any account so the student can log in again.'
                : 'Manage student profiles, verification, account status and membership access. Deleted accounts can be restored back to active anytime.'}
            </p>
          </div>
          <div className="student-toolbar-actions">
            <button
              type="button"
              className={`btn ${includeDeleted ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => onToggleDeleted(!includeDeleted)}
              style={{ fontWeight: 600 }}
            >
              {includeDeleted ? '← View Active Students' : '🗑 View Deleted Accounts'}
            </button>
            {!includeDeleted && (
              <button type="button" className="btn btn-gold" onClick={openCreate}>
                <Plus size={16}/> Create Student
              </button>
            )}
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}
        {notice && <div className="form-success">{notice}</div>}

        <div className="student-table-filters">
          <input
            aria-label="Search students"
            placeholder="Search name, email, phone or Student ID"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select
            aria-label="Verification filter"
            value={verifiedFilter}
            onChange={e => setVerifiedFilter(e.target.value)}
          >
            <option value="all">All verification statuses</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
          <select
            aria-label="Account status filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All account statuses</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
            {includeDeleted && <option value="deleted">Deleted</option>}
          </select>
        </div>

        <div className="student-table-wrap">
          <table className="student-management-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Verification</th>
                <th>Account</th>
                <th>Membership</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(student => (
                <tr key={student._id}>
                  <td>
                    <div className="student-cell">
                      <span className="student-manager-avatar">
                        <UserRound size={17}/>
                      </span>
                      <span>
                        <b>{student.fullName}</b>
                        <small>{student.email}</small>
                        <small>{student.mobile || 'No phone number'}</small>
                      </span>
                    </div>
                  </td>
                  <td className="student-id-cell">
                    <span className="student-id-pill-tag">
                      <span className="id-prefix">ID:</span>
                      <b className="id-value">{student.studentId || `STU-${String(student._id).slice(-10).toUpperCase()}`}</b>
                    </span>
                  </td>
                  <td>
                    <span className={`student-state-pill ${student.isEmailVerified ? 'good' : 'warning'}`}>
                      {student.isEmailVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`student-state-pill ${student.isDeleted ? 'danger' : student.isActive ? 'good' : 'muted'}`}
                      style={student.isDeleted ? { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', fontWeight: 600 } : {}}
                    >
                      {student.isDeleted ? 'Deleted' : student.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td>
                    <b>{student.subscription?.planName || 'No plan'}</b>
                    <small className="table-subline">{student.subscription?.status || 'No subscription'}</small>
                  </td>
                  <td>
                    <div className="student-table-actions">
                      {!student.isDeleted ? (
                        <>
                          <button type="button" title="Edit student" onClick={() => startEdit(student)}>
                            <Edit3 size={15}/>
                          </button>
                          {!student.isEmailVerified && (
                            <button
                              type="button"
                              title="Send email verification link"
                              aria-label={`Send verification email to ${student.email}`}
                              onClick={() => sendVerification(student)}
                              disabled={verificationSending === student._id}
                            >
                              <Mail size={15}/>
                            </button>
                          )}
                          <button
                            type="button"
                            title={student.isActive ? 'Disable account' : 'Enable account'}
                            onClick={() => toggleStatus(student)}
                          >
                            {student.isActive ? <EyeOff size={15}/> : <Eye size={15}/>}
                          </button>
                          <button
                            type="button"
                            className="danger"
                            title="Move to Deleted Accounts"
                            onClick={() => remove(student)}
                          >
                            <Trash2 size={15}/>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          title="Restore student account back to active"
                          onClick={() => restore(student)}
                          disabled={restoringId === student._id}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            minWidth: 'auto',
                            height: '32px',
                            padding: '0 12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            borderRadius: '6px',
                            background: '#ecfdf5',
                            color: '#047857',
                            border: '1px solid #6ee7b7',
                            cursor: 'pointer',
                          }}
                        >
                          <RotateCcw size={13}/>
                          {restoringId === student._id ? 'Restoring…' : 'Restore to Active'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="empty-panel">
              {students.length
                ? 'No students match these filters.'
                : includeDeleted
                ? 'No deleted student accounts found. All accounts are currently active.'
                : 'No student accounts yet. Select Create Student to add one.'}
            </div>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          className="student-modal-backdrop"
          role="presentation"
          onMouseDown={e => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <section
            className="student-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-modal-title"
          >
            <header>
              <div>
                <span className="eyebrow">TBLTH CONTROL ROOM</span>
                <h2 id="student-modal-title">{editing ? 'Edit student' : 'Create student account'}</h2>
              </div>
              <button type="button" className="student-modal-close" onClick={close} aria-label="Close">
                <X size={19}/>
              </button>
            </header>
            <p className="panel-help">
              {editing
                ? 'Update the student details. Leave password blank to keep it unchanged.'
                : 'Create a student login. Share the temporary password securely.'}
            </p>
            {error && <div className="form-error">{error}</div>}
            <form className="admin-form student-modal-form" onSubmit={submit}>
              <label>
                Full name
                <input
                  required
                  minLength="2"
                  maxLength="100"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={e => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label>
                Email address
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.mobile}
                  onChange={e => setForm({ ...form, mobile: e.target.value })}
                  placeholder="10–15 digits"
                />
              </label>
              <label>
                {editing ? 'New password (optional)' : 'Temporary password'}
                <input
                  type="password"
                  minLength="8"
                  required={!editing}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder={editing ? 'Leave blank to keep current password' : '8+ chars, uppercase, number, symbol'}
                />
              </label>
              <p className="panel-help">
                Password rules: at least 8 characters, 1 uppercase letter, 1 number, and 1 symbol.
              </p>
              <footer>
                <button type="button" className="btn btn-outline" onClick={close}>
                  Cancel
                </button>
                <button className="btn btn-gold" disabled={saving || busy}>
                  {saving ? 'Saving…' : editing ? 'Save changes' : 'Create Student'} <Plus size={15}/>
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
