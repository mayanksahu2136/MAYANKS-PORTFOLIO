import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi, skillsApi, experienceApi, certificationsApi, achievementsApi, contactApi, resumeApi } from '../../lib/api';
import { FolderOpen, Zap, Briefcase, Award, Mail, FileText, Trophy, ArrowRight } from 'lucide-react';

function StatCard({ label, value, icon: Icon, to, color }) {
  return (
    <Link to={to} className="admin-stat-card">
      <div className="admin-stat-icon" style={{ background: color }}>
        <Icon size={20} />
      </div>
      <div className="admin-stat-info">
        <div className="admin-stat-value">{value ?? '…'}</div>
        <div className="admin-stat-label">{label}</div>
      </div>
      <ArrowRight size={16} className="admin-stat-arrow" />
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [msgStats, setMsgStats] = useState({});
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      projectsApi.getAllAdmin().then((d) => setStats((s) => ({ ...s, projects: d.length }))),
      skillsApi.getAllAdmin().then((cats) => setStats((s) => ({
        ...s,
        skillCategories: cats.length,
        skills: cats.reduce((acc, c) => acc + c.skills.length, 0),
      }))),
      experienceApi.getAllAdmin().then((d) => setStats((s) => ({ ...s, experience: d.length }))),
      certificationsApi.getAllAdmin().then((d) => setStats((s) => ({ ...s, certifications: d.length }))),
      achievementsApi.getAllAdmin().then((d) => setStats((s) => ({ ...s, achievements: d.length }))),
      contactApi.getStats().then(setMsgStats),
      resumeApi.get().then(setResume).catch(() => setResume(null)),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Dashboard</h1>
        <p>Overview of your portfolio content</p>
      </div>

      {msgStats.new > 0 && (
        <div className="admin-alert admin-alert-info">
          📬 You have <strong>{msgStats.new}</strong> unread message{msgStats.new !== 1 ? 's' : ''}.{' '}
          <Link to="/admin/messages">View messages →</Link>
        </div>
      )}

      <div className="admin-stats-grid">
        <StatCard label="Projects" value={stats.projects} icon={FolderOpen} to="/admin/projects" color="#06b6d422" />
        <StatCard label="Skills" value={stats.skills} icon={Zap} to="/admin/skills" color="#8b5cf622" />
        <StatCard label="Experience" value={stats.experience} icon={Briefcase} to="/admin/experience" color="#10b98122" />
        <StatCard label="Certifications" value={stats.certifications} icon={Award} to="/admin/certifications" color="#f59e0b22" />
        <StatCard label="Achievements" value={stats.achievements} icon={Trophy} to="/admin/achievements" color="#ec489922" />
        <StatCard label="Messages" value={msgStats.total} icon={Mail} to="/admin/messages" color="#3b82f622" />
      </div>

      <div className="admin-dashboard-cards">
        <div className="admin-card">
          <h3>Resume</h3>
          {resume ? (
            <div className="admin-resume-status">
              <FileText size={20} />
              <div>
                <p className="admin-resume-name">{resume.originalName}</p>
                <p className="admin-resume-date">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
              </div>
              <Link to="/admin/resume" className="btn-secondary">Manage</Link>
            </div>
          ) : (
            <div className="admin-resume-empty">
              <p>No resume uploaded yet.</p>
              <Link to="/admin/resume" className="btn-primary">Upload Resume</Link>
            </div>
          )}
        </div>

        <div className="admin-card">
          <h3>Messages</h3>
          <div className="admin-msg-stats">
            <div className="admin-msg-stat"><span className="badge-new">New</span><strong>{msgStats.new ?? 0}</strong></div>
            <div className="admin-msg-stat"><span className="badge-read">Read</span><strong>{msgStats.read ?? 0}</strong></div>
            <div className="admin-msg-stat"><span className="badge-archived">Archived</span><strong>{msgStats.archived ?? 0}</strong></div>
          </div>
          <Link to="/admin/messages" className="btn-secondary" style={{ marginTop: '1rem', display: 'inline-block' }}>View All</Link>
        </div>
      </div>
    </div>
  );
}
