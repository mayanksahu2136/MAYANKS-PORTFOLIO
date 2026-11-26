import { useState, useEffect } from 'react';
import { contactApi } from '../../lib/api';
import { Mail, Archive, Trash2, Eye, RefreshCw } from 'lucide-react';

const STATUS_LABELS = { new: 'New', read: 'Read', archived: 'Archived' };

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => contactApi.getAll(filter || undefined).then(setMessages).finally(() => setLoading(false));
  useEffect(() => { load(); }, [filter]);

  const openMessage = async (m) => {
    try {
      const full = await contactApi.getById(m.id);
      setSelected(full);
      setMessages((ms) => ms.map((x) => x.id === full.id ? { ...x, status: 'read' } : x));
    } catch (ex) { setErr(ex.message); }
  };

  const handleStatus = async (id, status) => {
    try {
      await contactApi.updateStatus(id, status);
      setMessages((ms) => ms.map((m) => m.id === id ? { ...m, status } : m));
      if (selected?.id === id) setSelected((s) => ({ ...s, status }));
      setMsg('Status updated.');
    } catch (ex) { setErr(ex.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await contactApi.delete(id);
      setMessages((ms) => ms.filter((m) => m.id !== id));
      if (selected?.id === id) setSelected(null);
      setMsg('Message deleted.');
    } catch (ex) { setErr(ex.message); }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Messages</h1><p>{messages.length} messages</p></div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-filter" onClick={() => setFilter('')} style={{ fontWeight: !filter ? 700 : undefined }}>All</button>
          <button className="btn-filter" onClick={() => setFilter('new')} style={{ fontWeight: filter === 'new' ? 700 : undefined }}>New</button>
          <button className="btn-filter" onClick={() => setFilter('read')} style={{ fontWeight: filter === 'read' ? 700 : undefined }}>Read</button>
          <button className="btn-filter" onClick={() => setFilter('archived')} style={{ fontWeight: filter === 'archived' ? 700 : undefined }}>Archived</button>
          <button className="btn-utility" onClick={load} title="Refresh"><RefreshCw size={14} /></button>
        </div>
      </div>

      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}

      <div className="admin-messages-layout">
        {/* List */}
        <div className="admin-message-list">
          {loading ? <div className="spinner" /> : messages.length === 0 ? (
            <p className="admin-empty-note">No messages{filter ? ` with status "${filter}"` : ''}.</p>
          ) : messages.map((m) => (
            <div
              key={m.id}
              className={`admin-message-item ${m.status === 'new' ? 'is-new' : ''} ${selected?.id === m.id ? 'is-selected' : ''}`}
              onClick={() => openMessage(m)}
            >
              <div className="admin-message-meta">
                <strong>{m.name}</strong>
                <span className={`admin-badge admin-badge-${m.status}`}>{STATUS_LABELS[m.status]}</span>
              </div>
              <div className="admin-message-email">{m.email}</div>
              <div className="admin-message-subject">{m.subject || '(no subject)'}</div>
              <div className="admin-message-date">{new Date(m.createdAt).toLocaleDateString()}</div>
            </div>
          ))}
        </div>

        {/* Detail */}
        <div className="admin-message-detail">
          {selected ? (
            <>
              <div className="admin-message-detail-header">
                <div>
                  <h3>{selected.subject || '(no subject)'}</h3>
                  <p>From: <strong>{selected.name}</strong> ({selected.email})</p>
                  <p>Date: {new Date(selected.createdAt).toLocaleString()}</p>
                  {selected.company && <p>Company: {selected.company}</p>}
                  {selected.reason && <p>Reason: {selected.reason}</p>}
                </div>
                <div className="admin-message-detail-actions">
                  <button className="btn-utility" onClick={() => handleStatus(selected.id, 'archived')} title="Archive"><Archive size={14} /></button>
                  <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(selected.id)} title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="admin-message-body">{selected.message}</div>
              <a href={`mailto:${selected.email}?subject=Re: ${selected.subject || ''}`} className="btn-secondary">
                <Mail size={14} /> Reply via Email
              </a>
            </>
          ) : (
            <div className="admin-message-empty">
              <Mail size={40} />
              <p>Select a message to read it</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
