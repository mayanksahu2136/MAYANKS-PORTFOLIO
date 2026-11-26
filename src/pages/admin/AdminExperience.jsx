import { useState, useEffect } from 'react';
import { experienceApi } from '../../lib/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY = {
  title: '', organization: '', location: '', employmentType: 'internship',
  startDate: '', endDate: '', current: false, description: '',
  responsibilities: '', technologies: '', displayOrder: 0, published: true,
};

const TYPES = ['internship', 'part-time', 'full-time', 'contract', 'freelance', 'research'];

export default function AdminExperience() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => experienceApi.getAllAdmin().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const fmtDate = (d) => d ? new Date(d).toISOString().slice(0, 10) : '';
  const openEdit = (item) => setEditing({
    ...item,
    startDate: fmtDate(item.startDate),
    endDate: fmtDate(item.endDate),
    responsibilities: item.responsibilities?.join('\n') || '',
    technologies: item.technologies?.join(', ') || '',
  });
  const closeEdit = () => { setEditing(null); setErr(''); };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditing((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setErr('');
    try {
      const payload = {
        ...editing,
        responsibilities: editing.responsibilities.split('\n').map((r) => r.trim()).filter(Boolean),
        technologies: editing.technologies.split(',').map((t) => t.trim()).filter(Boolean),
        startDate: editing.startDate ? new Date(editing.startDate).toISOString() : undefined,
        endDate: editing.current ? null : (editing.endDate ? new Date(editing.endDate).toISOString() : null),
        displayOrder: parseInt(editing.displayOrder) || 0,
      };
      if (editing.id) await experienceApi.update(editing.id, payload);
      else await experienceApi.create(payload);
      await load(); closeEdit(); setMsg('Saved.');
    } catch (ex) { setErr(ex.message); } finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try { await experienceApi.delete(id); await load(); setMsg('Deleted.'); } catch (ex) { setErr(ex.message); }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Experience</h1><p>{items.length} entries</p></div>
        <button className="btn-primary" onClick={() => setEditing({ ...EMPTY })}><Plus size={14} /> Add</button>
      </div>
      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}
      <div className="admin-cards-list">
        {items.map((item) => (
          <div key={item.id} className="admin-card admin-list-card">
            <div className="admin-list-card-info">
              <strong>{item.title}</strong>
              <span> @ {item.organization}</span>
              <span className="admin-badge">{item.employmentType}</span>
              {!item.published && <span className="admin-badge">Hidden</span>}
            </div>
            <div className="admin-list-card-actions">
              <button className="btn-utility" onClick={() => openEdit(item)}><Edit2 size={14} /></button>
              <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(item.id, item.title)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="admin-empty-note">No experience entries yet.</p>}
      </div>
      {editing && (
        <div className="admin-modal-overlay" onClick={closeEdit}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing.id ? 'Edit' : 'Add'} Experience</h2>
              <button className="btn-utility" onClick={closeEdit}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-body">
              {err && <div className="admin-alert admin-alert-error">{err}</div>}
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Title *</label><input name="title" value={editing.title} onChange={handleChange} required /></div>
                <div className="admin-form-group"><label>Organization *</label><input name="organization" value={editing.organization} onChange={handleChange} required /></div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Type</label><select name="employmentType" value={editing.employmentType} onChange={handleChange}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
                <div className="admin-form-group"><label>Location</label><input name="location" value={editing.location || ''} onChange={handleChange} /></div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Start Date</label><input type="date" name="startDate" value={editing.startDate} onChange={handleChange} /></div>
                <div className="admin-form-group"><label>End Date</label><input type="date" name="endDate" value={editing.endDate || ''} onChange={handleChange} disabled={editing.current} /></div>
              </div>
              <label className="admin-checkbox-label"><input type="checkbox" name="current" checked={editing.current} onChange={handleChange} /> Currently working here</label>
              <div className="admin-form-group"><label>Description *</label><textarea name="description" value={editing.description} onChange={handleChange} rows={3} required /></div>
              <div className="admin-form-group"><label>Responsibilities (one per line)</label><textarea name="responsibilities" value={editing.responsibilities} onChange={handleChange} rows={4} /></div>
              <div className="admin-form-group"><label>Technologies (comma-separated)</label><input name="technologies" value={editing.technologies} onChange={handleChange} /></div>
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
