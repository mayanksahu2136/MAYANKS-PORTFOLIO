import { useState, useEffect } from 'react';
import { projectsApi } from '../../lib/api';
import { Plus, Edit2, Trash2, ExternalLink, Github, Eye, EyeOff } from 'lucide-react';

const EMPTY_PROJECT = {
  title: '', shortDesc: '', longDesc: '', technologies: '', category: 'Web',
  githubUrl: '', demoUrl: '', featured: false, status: 'completed', displayOrder: 0, published: true,
};

const CATEGORIES = [
  'Web Development / Productivity Tools',
  'Artificial Intelligence / Machine Learning',
  'Machine Learning / Predictive Analytics',
  'Machine Learning / Regression',
  'Web',
  'AI/ML',
  'Mobile',
  'Systems',
  'Other',
];
const STATUSES = ['completed', 'in-progress', 'planned'];

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | project object (new or existing)
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => projectsApi.getAllAdmin().then(setProjects).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openNew = () => setEditing({ ...EMPTY_PROJECT });
  const openEdit = (p) => setEditing({ ...p, technologies: p.technologies?.join(', ') || '' });
  const closeEdit = () => { setEditing(null); setErr(''); setMsg(''); };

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
        technologies: editing.technologies.split(',').map((t) => t.trim()).filter(Boolean),
        displayOrder: parseInt(editing.displayOrder) || 0,
      };
      if (editing.id) {
        await projectsApi.update(editing.id, payload);
        setMsg('Project updated.');
      } else {
        await projectsApi.create(payload);
        setMsg('Project created.');
      }
      await load();
      closeEdit();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete project "${title}"? This cannot be undone.`)) return;
    try {
      await projectsApi.delete(id);
      setProjects((ps) => ps.filter((p) => p.id !== id));
      setMsg('Project deleted.');
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const togglePublished = async (p) => {
    try {
      await projectsApi.update(p.id, { published: !p.published });
      await load();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Projects</h1>
          <p>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={14} /> Add Project</button>
      </div>

      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th>Published</th><th>Links</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.title}</strong><br /><small>{p.shortDesc?.slice(0, 60)}…</small></td>
                <td><span className="admin-badge">{p.category}</span></td>
                <td><span className={`admin-badge admin-badge-${p.status}`}>{p.status}</span></td>
                <td>{p.featured ? '⭐' : '—'}</td>
                <td>
                  <button className="btn-utility" onClick={() => togglePublished(p)} title={p.published ? 'Published — click to unpublish' : 'Hidden — click to publish'}>
                    {p.published ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                </td>
                <td>
                  {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="admin-link"><Github size={14} /></a>}
                  {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="admin-link"><ExternalLink size={14} /></a>}
                </td>
                <td>
                  <button className="btn-utility" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                  <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(p.id, p.title)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && <tr><td colSpan={7} className="admin-empty-row">No projects yet</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="admin-modal-overlay" onClick={closeEdit}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing.id ? 'Edit Project' : 'New Project'}</h2>
              <button className="btn-utility" onClick={closeEdit}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-body">
              {err && <div className="admin-alert admin-alert-error">{err}</div>}
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Title *</label>
                  <input name="title" value={editing.title} onChange={handleChange} required />
                </div>
                <div className="admin-form-group">
                  <label>Category</label>
                  <select name="category" value={editing.category} onChange={handleChange}>
                    {[...new Set([...CATEGORIES, editing.category].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="admin-form-group">
                <label>Short Description *</label>
                <input name="shortDesc" value={editing.shortDesc} onChange={handleChange} required />
              </div>
              <div className="admin-form-group">
                <label>Long Description</label>
                <textarea name="longDesc" value={editing.longDesc || ''} onChange={handleChange} rows={4} />
              </div>
              <div className="admin-form-group">
                <label>Technologies (comma-separated)</label>
                <input name="technologies" value={editing.technologies} onChange={handleChange} placeholder="React, Node.js, PostgreSQL" />
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>GitHub URL</label>
                  <input type="url" name="githubUrl" value={editing.githubUrl || ''} onChange={handleChange} />
                </div>
                <div className="admin-form-group">
                  <label>Demo URL</label>
                  <input type="url" name="demoUrl" value={editing.demoUrl || ''} onChange={handleChange} />
                </div>
              </div>
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Status</label>
                  <select name="status" value={editing.status} onChange={handleChange}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Display Order</label>
                  <input type="number" name="displayOrder" value={editing.displayOrder} onChange={handleChange} />
                </div>
              </div>
              <div className="admin-form-checkboxes">
                <label className="admin-checkbox-label">
                  <input type="checkbox" name="featured" checked={editing.featured} onChange={handleChange} />
                  Featured project
                </label>
                <label className="admin-checkbox-label">
                  <input type="checkbox" name="published" checked={editing.published} onChange={handleChange} />
                  Published (visible on site)
                </label>
              </div>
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
