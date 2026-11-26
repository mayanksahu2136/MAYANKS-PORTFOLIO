import { useState, useEffect } from 'react';
import { certificationsApi } from '../../lib/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY = { title: '', issuer: '', category: 'general', issueDate: '', credentialId: '', verificationUrl: '', description: '', displayOrder: 0, published: true };
const CATS = ['Data Science', 'AI/ML', 'Leadership & Service', 'Web Development', 'Programming', 'Cloud', 'general', 'Other'];

export default function AdminCertifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => certificationsApi.getAllAdmin().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const closeEdit = () => { setEditing(null); setErr(''); };
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditing((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setErr('');
    try {
      const payload = { ...editing, issueDate: editing.issueDate ? new Date(editing.issueDate).toISOString() : null, displayOrder: parseInt(editing.displayOrder) || 0 };
      if (editing.id) await certificationsApi.update(editing.id, payload);
      else await certificationsApi.create(payload);
      await load(); closeEdit(); setMsg('Saved.');
    } catch (ex) { setErr(ex.message); } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await certificationsApi.delete(id); await load(); setMsg('Deleted.'); } catch (ex) { setErr(ex.message); }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Certifications</h1><p>{items.length} entries</p></div>
        <button className="btn-primary" onClick={() => setEditing({ ...EMPTY })}><Plus size={14} /> Add</button>
      </div>
      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}
      <div className="admin-cards-list">
        {items.map((item) => (
          <div key={item.id} className="admin-card admin-list-card">
            <div className="admin-list-card-info">
              <strong>{item.title}</strong><span> — {item.issuer}</span>
              <span className="admin-badge">{item.category}</span>
              {!item.published && <span className="admin-badge">Hidden</span>}
            </div>
            <div className="admin-list-card-actions">
              <button className="btn-utility" onClick={() => setEditing({ ...item, issueDate: item.issueDate ? new Date(item.issueDate).toISOString().slice(0, 10) : '' })}><Edit2 size={14} /></button>
              <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(item.id, item.title)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="admin-empty-note">No certifications yet.</p>}
      </div>
      {editing && (
        <div className="admin-modal-overlay" onClick={closeEdit}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header"><h2>{editing.id ? 'Edit' : 'Add'} Certification</h2><button className="btn-utility" onClick={closeEdit}>✕</button></div>
            <form onSubmit={handleSave} className="admin-modal-body">
              {err && <div className="admin-alert admin-alert-error">{err}</div>}
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Title *</label><input name="title" value={editing.title} onChange={handleChange} required /></div>
                <div className="admin-form-group"><label>Issuer *</label><input name="issuer" value={editing.issuer} onChange={handleChange} required /></div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Category</label><select name="category" value={editing.category} onChange={handleChange}>{[...new Set([...CATS, editing.category].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}</select></div>
                <div className="admin-form-group"><label>Issue Date</label><input type="date" name="issueDate" value={editing.issueDate || ''} onChange={handleChange} /></div>
              </div>
              <div className="admin-form-group"><label>Credential ID</label><input name="credentialId" value={editing.credentialId || ''} onChange={handleChange} /></div>
              <div className="admin-form-group"><label>Verification URL</label><input type="url" name="verificationUrl" value={editing.verificationUrl || ''} onChange={handleChange} /></div>
              <div className="admin-form-group"><label>Description</label><textarea name="description" value={editing.description || ''} onChange={handleChange} rows={3} /></div>
              <label className="admin-checkbox-label"><input type="checkbox" name="published" checked={editing.published} onChange={handleChange} /> Published</label>
              <div className="admin-modal-footer">
                <button type="button" className="btn-secondary" onClick={closeEdit}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
