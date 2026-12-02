import React from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import NotificationBell from './NotificationBell.jsx';

export default function AdminNavigation({ menu, user, section, setSection, notice, setNotice, mobileMenuOpen, setMobileMenuOpen, logout, title }) {
  const handleNotificationNavigate = (link, item) => {
    const type = item?.type || '';
    if (['cash_request', 'payment_received', 'payment'].includes(type) || link.includes('payments')) setSection('payments');
    else if (type === 'contact_message' || link.includes('messages')) setSection('messages');
    else if (type === 'verification') setSection('students');
    else if (type === 'live_class' || link.includes('live')) setSection('live-classes');
    else if (type === 'announcement' || link.includes('announcements')) setSection('announcements');
    else if (link.includes('admin')) setSection('overview');
  };

  return (
    <>
      <aside className={`admin-sidebar${mobileMenuOpen ? ' mobile-menu-open' : ''}`}>
        <Link to="/" className="account-logo">TBLTH <span>ADMIN</span></Link>
        <button type="button" className="admin-mobile-menu-toggle" aria-label={mobileMenuOpen ? 'Hide admin menu' : 'Show admin menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}>
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          <span>{mobileMenuOpen ? 'Hide menu' : 'Show menu'}</span>
        </button>
        <div className="admin-sidebar-caption">ACADEMY WORKSPACE</div>
        {menu.filter(([key]) => (key !== 'audit' || user.role === 'super_admin') && (key !== 'admins' || ['admin', 'super_admin'].includes(user.role)) && (key !== 'courses' || ['admin', 'super_admin'].includes(user.role))).map(([key, label, Icon]) => (
          <button key={key} className={`admin-menu-item ${section === key ? 'selected' : ''}`} onClick={() => { setSection(key); setNotice(''); setMobileMenuOpen(false); }}>
            <Icon size={16} /> {label}
          </button>
        ))}
        <div className="admin-sidebar-bottom">
          <span>{user.fullName || user.name || user.email}</span>
          <small>{user.role?.replace('_', ' ')}</small>
          <button onClick={logout}><LogOut size={15} /> Sign out</button>
        </div>
      </aside>
      <header className="admin-topbar">
        <div><span className="eyebrow"><i /> TBLTH CONTROL ROOM</span><h1>{title}</h1></div>
        <div className="admin-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <NotificationBell isAdmin onNavigate={handleNotificationNavigate} />
          <Link to="/" className="btn btn-outline btn-small">View website ↗</Link>
        </div>
      </header>
    </>
  );
}
