import React, { useEffect, useRef, useState } from 'react';
import {
  Banknote,
  Bell,
  CheckCheck,
  ExternalLink,
  MailCheck,
  MessageSquare,
  Send,
  ShieldCheck,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { connectLiveUpdates } from '../services/socket.js';
import '../styles/components/NotificationBell.css';

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const past = new Date(dateStr);
  const diffSec = Math.floor((now - past) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return past.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'live_class':
      return <Video size={16} className="notif-icon live" />;
    case 'cash_request':
      return <Banknote size={16} className="notif-icon cash" />;
    case 'contact_message':
      return <MessageSquare size={16} className="notif-icon contact" />;
    case 'verification':
      return <ShieldCheck size={16} className="notif-icon verification" />;
    case 'payment_received':
    case 'payment':
      return <Wallet size={16} className="notif-icon payment" />;
    case 'announcement':
      return <Send size={16} className="notif-icon announcement" />;
    default:
      return <Bell size={16} className="notif-icon default" />;
  }
};

export default function NotificationBell({ isAdmin = false, onNavigate = null }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [clearingIds, setClearingIds] = useState([]);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/api/notifications');
      const data = res.data || res;
      setNotifications(data.notifications || []);
      setUnreadCount(typeof data.unreadCount === 'number' ? data.unreadCount : 0);
    } catch {
      // Ignore background notification fetch errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const socket = connectLiveUpdates();
    if (!socket) return undefined;

    const handleNewNotification = (newNotif) => {
      setNotifications((prev) => [
        { ...newNotif, isRead: false },
        ...prev.filter((n) => String(n._id) !== String(newNotif._id)),
      ]);
      setUnreadCount((c) => c + 1);
    };

    socket.on('notification:new', handleNewNotification);

    return () => {
      socket.off('notification:new', handleNewNotification);
    };
  }, []);

  // Click outside listener
  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleMarkRead = async (item) => {
    if (!item.isRead) {
      try {
        await apiRequest(`/api/notifications/${item._id}/read`, { method: 'PATCH' });
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Continue navigation even if read ping failed
      }
    }

  };

  const handleViewDetails = async (item) => {
    await handleMarkRead(item);
    if (!item.link) return;
    setOpen(false);
    if (onNavigate) {
      onNavigate(item.link, item);
      return;
    }
    if (item.link.startsWith('#')) {
      document.querySelector(item.link)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.location.assign(item.link);
  };

  const handleClearOne = async (item) => {
    setClearingIds((ids) => [...ids, item._id]);
    try {
      await apiRequest(`/api/notifications/${item._id}/clear`, { method: 'PATCH' });
      setNotifications((prev) => prev.filter((n) => String(n._id) !== String(item._id)));
      if (!item.isRead) setUnreadCount((count) => Math.max(0, count - 1));
    } catch {
      setClearingIds((ids) => ids.filter((id) => id !== item._id));
    } finally {
      setClearingIds((ids) => ids.filter((id) => id !== item._id));
    }
  };

  const handleClearAll = async () => {
    if (clearingAll || notifications.length === 0) return;
    setClearingAll(true);
    try {
      await apiRequest('/api/notifications/clear-all', { method: 'PATCH' });
      setNotifications([]);
      setUnreadCount(0);
    } catch {
      // Keep notifications visible if the server request fails.
    } finally {
      setClearingAll(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;
    try {
      setMarkingAll(true);
      await apiRequest('/api/notifications/mark-all-read', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="tblth-notif-container" ref={dropdownRef}>
      <button
        type="button"
        className={`tblth-notif-trigger ${unreadCount > 0 ? 'has-unread' : ''}`}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        title={unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'Notifications'}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="tblth-notif-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="tblth-notif-dropdown" role="region" aria-label="Notifications Panel">
          <div className="tblth-notif-header">
            <div className="tblth-notif-title-area">
              <h4>Notifications</h4>
              {unreadCount > 0 && (
                <span className="tblth-notif-unread-pill">{unreadCount} new</span>
              )}
            </div>
            <div className="tblth-notif-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="tblth-notif-markall-btn"
                  onClick={handleMarkAllRead}
                  disabled={markingAll}
                  title="Mark all as read"
                >
                  <CheckCheck size={14} />
                  <span>Mark all read</span>
                </button>
              )}
              {notifications.length > 0 && (
                <button type="button" className="tblth-notif-clearall-btn" onClick={handleClearAll} disabled={clearingAll}>
                  <span>{clearingAll ? 'Clearing…' : 'Clear all'}</span>
                </button>
              )}
              <button
                type="button"
                className="tblth-notif-close-btn"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="tblth-notif-list">
            {loading && notifications.length === 0 ? (
              <div className="tblth-notif-empty">Loading notifications…</div>
            ) : notifications.length === 0 ? (
              <div className="tblth-notif-empty">
                <Bell size={24} className="tblth-notif-empty-icon" />
                <p>No notifications yet</p>
                <small>You're all caught up!</small>
              </div>
            ) : (
              notifications.map((item) => (
                <article
                  key={item._id}
                  className={`tblth-notif-item ${!item.isRead ? 'unread' : ''} ${
                    item.link ? 'clickable' : ''
                  }`}
                >
                  <div className="tblth-notif-item-icon">
                    {getNotificationIcon(item.type)}
                  </div>
                  <div className="tblth-notif-item-body">
                    <div className="tblth-notif-item-top">
                      <strong className="tblth-notif-item-title">{item.title}</strong>
                      <span className="tblth-notif-item-time">
                        {formatTimeAgo(item.createdAt)}
                      </span>
                    </div>
                    <p className="tblth-notif-item-message">{item.message}</p>
                    <div className="tblth-notif-item-actions">
                      {item.link && (
                        <button type="button" className="tblth-notif-item-link-label" onClick={() => handleViewDetails(item)}>
                          View details <ExternalLink size={11} />
                        </button>
                      )}
                      <button type="button" className="tblth-notif-clear-btn" onClick={() => handleClearOne(item)} disabled={clearingIds.includes(item._id)}>
                        Clear
                      </button>
                    </div>
                  </div>
                  {!item.isRead && <span className="tblth-notif-unread-dot" />}
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
