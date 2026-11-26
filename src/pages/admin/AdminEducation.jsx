import { useState, useEffect } from 'react';
import { educationApi } from '../../lib/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY = { institution: '', degree: '', field: '', board: '', startYear: '', endYear: '', current: false, grade: '', location: '', description: '', displayOrder: 0 };

export default function AdminEducation() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => educationApi.getAllAdmin().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const closeEdit = () => { setEditing(null); setErr(''); };
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditing((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setErr('');
    try {
      const payload = { ...editing, startYear: parseInt(editing.startYear) || undefined, endYear: editing.endYear ? parseInt(editing.endYear) : null, displayOrder: parseInt(editing.displayOrder) || 0 };
      if (editing.id) await educationApi.update(editing.id, payload);
      else await educationApi.create(payload);
      await load(); closeEdit(); setMsg('Saved.');
    } catch (ex) { setErr(ex.message); } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await educationApi.delete(id); await load(); setMsg('Deleted.'); } catch (ex) { setErr(ex.message); }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Education</h1><p>{items.length} entries</p></div>
        <button className="btn-primary" onClick={() => setEditing({ ...EMPTY })}><Plus size={14} /> Add</button>
      </div>
      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}
      <div className="admin-cards-list">
        {items.map((item) => (
          <div key={item.id} className="admin-card admin-list-card">
            <div className="admin-list-card-info">
              <strong>{item.institution}</strong>
              <span> — {item.degree} in {item.field}</span>
              <span className="admin-badge">{item.startYear}–{item.endYear || 'Present'}</span>
            </div>
            <div className="admin-list-card-actions">
              <button className="btn-utility" onClick={() => setEditing({ ...item, startYear: item.startYear || '', endYear: item.endYear || '' })}><Edit2 size={14} /></button>
              <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(item.id, item.institution)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="admin-empty-note">No education entries yet.</p>}
      </div>
      {editing && (
        <div className="admin-modal-overlay" onClick={closeEdit}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header"><h2>{editing.id ? 'Edit' : 'Add'} Education</h2><button className="btn-utility" onClick={closeEdit}>✕</button></div>
            <form onSubmit={handleSave} className="admin-modal-body">
              {err && <div className="admin-alert admin-alert-error">{err}</div>}
              <div className="admin-form-group"><label>Institution *</label><input name="institution" value={editing.institution} onChange={handleChange} required /></div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Degree *</label><input name="degree" value={editing.degree} onChange={handleChange} required /></div>
                <div className="admin-form-group"><label>Field *</label><input name="field" value={editing.field} onChange={handleChange} required /></div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Board (optional)</label><input name="board" value={editing.board || ''} onChange={handleChange} /></div>
                <div className="admin-form-group"><label>Grade (optional)</label><input name="grade" value={editing.grade || ''} onChange={handleChange} /></div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group"><label>Start Year</label><input type="number" name="startYear" value={editing.startYear} onChange={handleChange} /></div>
                <div className="admin-form-group"><label>End Year</label><input type="number" name="endYear" value={editing.endYear || ''} onChange={handleChange} disabled={editing.current} /></div>
              </div>
              <label className="admin-checkbox-label"><input type="checkbox" name="current" checked={editing.current} onChange={handleChange} /> Currently enrolled</label>
              <div className="admin-form-group"><label>Location</label><input name="location" value={editing.location || ''} onChange={handleChange} /></div>
              <div className="admin-form-group"><label>Description</label><textarea name="description" value={editing.description || ''} onChange={handleChange} rows={3} /></div>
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
