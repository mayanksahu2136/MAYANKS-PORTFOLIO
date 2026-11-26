import { useState, useEffect } from 'react';
import { resumeApi } from '../../lib/api';
import { Upload, FileText, Trash2, Download, Eye, CheckCircle } from 'lucide-react';

export default function AdminResume() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [uploadForm, setUploadForm] = useState({ description: '', versionNotes: '' });

  const load = () => resumeApi.getAll().then(setResumes).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setErr(''); setMsg('');
    try {
      await resumeApi.upload(file, uploadForm.description, uploadForm.versionNotes);
      await load();
      setMsg('Resume uploaded and set as active.');
      setUploadForm({ description: '', versionNotes: '' });
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (id) => {
    try {
      await resumeApi.publish(id);
      await load();
      setMsg('Resume set as active.');
    } catch (ex) { setErr(ex.message); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await resumeApi.delete(id);
      await load();
      setMsg('Resume deleted.');
    } catch (ex) { setErr(ex.message); }
  };

  if (loading) return <div className="admin-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>Resume</h1><p>Manage your resume PDF</p></div>
      </div>

      {msg && <div className="admin-alert admin-alert-success">{msg}</div>}
      {err && <div className="admin-alert admin-alert-error">{err}</div>}

      {/* Upload card */}
      <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
        <h3>Upload New Resume</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: 'var(--text-sm)' }}>
          PDF only. Uploading a new resume will automatically make it the active one.
        </p>
        <div className="admin-form-row">
          <div className="admin-form-group">
            <label>Description (optional)</label>
            <input value={uploadForm.description} onChange={(e) => setUploadForm((f) => ({ ...f, description: e.target.value }))} placeholder="e.g. Updated skills section" />
          </div>
          <div className="admin-form-group">
            <label>Version Notes (optional)</label>
            <input value={uploadForm.versionNotes} onChange={(e) => setUploadForm((f) => ({ ...f, versionNotes: e.target.value }))} placeholder="e.g. v2.1" />
          </div>
        </div>
        <label className="btn-primary admin-upload-label" style={{ cursor: uploading ? 'not-allowed' : 'pointer', opacity: uploading ? 0.7 : 1 }}>
          <Upload size={14} /> {uploading ? 'Uploading…' : 'Choose PDF to Upload'}
          <input type="file" accept="application/pdf" hidden onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {/* Resume history */}
      <div className="admin-card">
        <h3>Resume History</h3>
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr><th>File</th><th>Uploaded</th><th>Size</th><th>Notes</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {resumes.map((r) => (
                <tr key={r.id}>
                  <td><FileText size={14} style={{ marginRight: 6 }} />{r.originalName}</td>
                  <td>{new Date(r.uploadedAt).toLocaleDateString()}</td>
                  <td>{(r.fileSize / 1024).toFixed(1)} KB</td>
                  <td>{r.versionNotes || '—'}</td>
                  <td>{r.published ? <span className="admin-badge admin-badge-success">Active</span> : <span className="admin-badge">Archived</span>}</td>
                  <td>
                    <a href={resumeApi.viewUrl} target="_blank" rel="noopener noreferrer" className="btn-utility" title="View"><Eye size={14} /></a>
                    <a href={resumeApi.downloadUrl} download className="btn-utility" title="Download"><Download size={14} /></a>
                    {!r.published && (
                      <button className="btn-utility" onClick={() => handlePublish(r.id)} title="Set as active"><CheckCircle size={14} /></button>
                    )}
                    <button className="btn-utility admin-btn-danger" onClick={() => handleDelete(r.id, r.originalName)}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {resumes.length === 0 && <tr><td colSpan={6} className="admin-empty-row">No resume uploaded yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
