import { useState, useEffect } from 'react';
import { skillsApi } from '../../lib/api';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight } from 'lucide-react';

export default function AdminSkills() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [newCat, setNewCat] = useState('');
  const [newSkill, setNewSkill] = useState({ name: '', categoryId: '' });
  const [expanded, setExpanded] = useState({});

  const load = () => skillsApi.getAllAdmin().then(setCategories).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await skillsApi.createCategory({ name: newCat.trim(), displayOrder: categories.length + 1 });
      setNewCat('');
      await load();
      setMsg('Category added.');
    } catch (ex) { setErr(ex.message); }
  };

  const deleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}" and all its skills?`)) return;
    try {
      await skillsApi.deleteCategory(id);
      await load();
      setMsg('Category deleted.');
    } catch (ex) { setErr(ex.message); }
  };

  const addSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.name.trim() || !newSkill.categoryId) return;
    try {
      const cat = categories.find((c) => c.id === newSkill.categoryId);
      await skillsApi.createSkill({ ...newSkill, name: newSkill.name.trim(), displayOrder: (cat?.skills?.length || 0) + 1 });
      setNewSkill({ name: '', categoryId: newSkill.categoryId });
      await load();
      setMsg('Skill added.');
    } catch (ex) { setErr(ex.message); }
  };

  const deleteSkill = async (id, name) => {
    if (!window.confirm(`Delete skill "${name}"?`)) return;
    try {
      await skillsApi.deleteSkill(id);
      await load();
      setMsg('Skill deleted.');
    } catch (ex) { setErr(ex.message); }
  };

  const toggleExpanded = (id) => setExpanded((e) => ({ ...e, [id]: !e[id] }));

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Skills</h1><p>{categories.length} categories</p></div>
      </div>

      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}

      {/* Add category */}
      <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
        <h3>Add Category</h3>
        <form onSubmit={addCategory} className="admin-inline-form">
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Category name, e.g. Languages" />
          <button type="submit" className="btn-primary"><Plus size={14} /> Add</button>
        </form>
      </div>

      {/* Add skill */}
      <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
        <h3>Add Skill</h3>
        <form onSubmit={addSkill} className="admin-inline-form">
          <select value={newSkill.categoryId} onChange={(e) => setNewSkill((s) => ({ ...s, categoryId: e.target.value }))}>
            <option value="">Select category…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input value={newSkill.name} onChange={(e) => setNewSkill((s) => ({ ...s, name: e.target.value }))} placeholder="Skill name, e.g. Python" />
          <button type="submit" className="btn-primary"><Plus size={14} /> Add</button>
        </form>
      </div>

      {/* Categories list */}
      <div className="admin-skills-list">
        {categories.map((cat) => (
          <div key={cat.id} className="admin-card">
            <div className="admin-skill-cat-header" onClick={() => toggleExpanded(cat.id)}>
              {expanded[cat.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <strong>{cat.name}</strong>
              <span className="admin-badge">{cat.skills.length} skills</span>
              <button className="btn-utility admin-btn-danger" onClick={(e) => { e.stopPropagation(); deleteCategory(cat.id, cat.name); }}>
                <Trash2 size={14} />
              </button>
            </div>
            {expanded[cat.id] && (
              <div className="admin-skill-list">
                {cat.skills.map((sk) => (
                  <div key={sk.id} className="admin-skill-item">
                    <span>{sk.name}</span>
                    <button className="btn-utility admin-btn-danger" onClick={() => deleteSkill(sk.id, sk.name)}><Trash2 size={12} /></button>
                  </div>
                ))}
                {cat.skills.length === 0 && <p className="admin-empty-note">No skills in this category.</p>}
              </div>
            )}
          </div>
        ))}
        {categories.length === 0 && <p className="admin-empty-note">No skill categories yet.</p>}
      </div>
    </div>
  );
}
