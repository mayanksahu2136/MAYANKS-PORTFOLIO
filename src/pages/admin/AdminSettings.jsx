import { useState, useEffect } from 'react';
import { settingsApi } from '../../lib/api';
import { Save } from 'lucide-react';

const EMPTY = { siteTitle: '', siteDescription: '', seoTitle: '', seoDesc: '', publicEmail: '', location: '', contactVisible: true, accentColor: '#06b6d4' };

export default function AdminSettings() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    settingsApi.get().then((s) => { setForm({ ...EMPTY, ...s }); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(''); setErr('');
    try {
      await settingsApi.update(form);
      setMsg('Settings saved.');
    } catch (ex) { setErr(ex.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header"><h1>Settings</h1><p>Website configuration</p></div>
      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}
      <form onSubmit={handleSave} className="admin-card" style={{ maxWidth: 640 }}>
        <h3>Site Information</h3>
        <div className="admin-form-group"><label>Site Title</label><input name="siteTitle" value={form.siteTitle} onChange={handleChange} /></div>
        <div className="admin-form-group"><label>Site Description</label><input name="siteDescription" value={form.siteDescription} onChange={handleChange} /></div>
        <div className="admin-form-group"><label>SEO Title (optional)</label><input name="seoTitle" value={form.seoTitle || ''} onChange={handleChange} /></div>
        <div className="admin-form-group"><label>SEO Description (optional)</label><textarea name="seoDesc" value={form.seoDesc || ''} onChange={handleChange} rows={3} /></div>
        <div className="admin-section-divider"><span>Contact</span></div>
        <div className="admin-form-row">
          <div className="admin-form-group"><label>Public Email</label><input type="email" name="publicEmail" value={form.publicEmail || ''} onChange={handleChange} /></div>
          <div className="admin-form-group"><label>Location</label><input name="location" value={form.location || ''} onChange={handleChange} /></div>
        </div>
        <label className="admin-checkbox-label">
          <input type="checkbox" name="contactVisible" checked={form.contactVisible} onChange={handleChange} />
          Show contact section on public site
        </label>
        <div className="admin-section-divider"><span>Theme</span></div>
        <div className="admin-form-group">
          <label>Accent Color</label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input type="color" name="accentColor" value={form.accentColor} onChange={handleChange} style={{ width: 48, height: 36, border: 'none', cursor: 'pointer' }} />
            <input name="accentColor" value={form.accentColor} onChange={handleChange} style={{ flex: 1 }} placeholder="#06b6d4" />
          </div>
        </div>
        <div className="admin-form-actions" style={{ marginTop: '1.5rem' }}>
          <button type="submit" className="btn-primary" disabled={saving}><Save size={14} /> {saving ? 'Saving…' : 'Save Settings'}</button>
        </div>
      </form>
    </div>
  );
}
