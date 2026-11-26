import { useState, useEffect } from 'react';
import { profileApi, uploadApi } from '../../lib/api';
import { User, Save, Upload } from 'lucide-react';

const EMPTY = {
  name: '', title: '', tagline: '', bio: '', detailedBio: '',
  email: '', phone: '', location: '', availability: '',
  githubUrl: '', linkedinUrl: '', instagramUrl: '', leetcodeUrl: '',
};

export default function AdminProfile() {
  const [form, setForm] = useState(EMPTY);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    profileApi.get().then((p) => {
      setForm({ ...EMPTY, ...p });
      setImageUrl(p.profileImageUrl || '');
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(''); setErr('');
    try {
      const { id, updatedAt, ...payload } = form;
      await profileApi.update(payload);
      setMsg('Profile saved successfully.');
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await profileApi.uploadImage(file);
      setImageUrl(url);
      setMsg('Profile image updated.');
    } catch (ex) {
      setErr(ex.message);
    }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Profile</h1>
        <p>Your public profile information</p>
      </div>

      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}

      <div className="admin-profile-layout">
        {/* Image card */}
        <div className="admin-card admin-profile-image-card">
          <div className="admin-profile-avatar">
            {imageUrl ? (
              <img src={imageUrl} alt="Profile" />
            ) : (
              <div className="admin-profile-avatar-placeholder"><User size={48} /></div>
            )}
          </div>
          <label className="btn-secondary admin-upload-label">
            <Upload size={14} /> Change Photo
            <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
          </label>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="admin-card admin-profile-form-card">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="admin-form-group">
              <label>Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="AI/ML Developer & Software Engineer" />
            </div>
          </div>
          <div className="admin-form-group">
            <label>Tagline</label>
            <input name="tagline" value={form.tagline} onChange={handleChange} />
          </div>
          <div className="admin-form-group">
            <label>Short Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} rows={4} />
          </div>
          <div className="admin-form-group">
            <label>Detailed Bio (optional)</label>
            <textarea name="detailedBio" value={form.detailedBio || ''} onChange={handleChange} rows={5} />
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="admin-form-group">
              <label>Phone (optional)</label>
              <input name="phone" value={form.phone || ''} onChange={handleChange} />
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Location</label>
              <input name="location" value={form.location || ''} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label>Availability</label>
              <input name="availability" value={form.availability || ''} onChange={handleChange} placeholder="Open to opportunities" />
            </div>
          </div>
          <div className="admin-section-divider"><span>Social Links</span></div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>GitHub URL</label>
              <input type="url" name="githubUrl" value={form.githubUrl || ''} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label>LinkedIn URL</label>
              <input type="url" name="linkedinUrl" value={form.linkedinUrl || ''} onChange={handleChange} />
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>LeetCode URL</label>
              <input type="url" name="leetcodeUrl" value={form.leetcodeUrl || ''} onChange={handleChange} />
            </div>
            <div className="admin-form-group">
              <label>Instagram URL</label>
              <input type="url" name="instagramUrl" value={form.instagramUrl || ''} onChange={handleChange} />
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={14} /> {saving ? 'Saving…' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
