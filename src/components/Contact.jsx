import React, { useState } from 'react';
import {
  Mail,
  Send,
  Copy,
  Check,
  Github,
  Linkedin,
  Instagram,
  Code2,
  ArrowUpRight,
  MapPin,
  Phone,
} from 'lucide-react';
import { contactApi } from '../lib/api';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

export default function Contact() {
  const { profile, settings } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitStatus, setSubmitStatus] = useState('idle'); // idle | loading | success | error
  const [submitMsg, setSubmitMsg] = useState('');

  const email = profile?.email || settings?.publicEmail || '';
  const phone = settings?.contactVisible !== false ? (profile?.phone || '') : '';
  const location = profile?.location || settings?.location || '';
  const availability = profile?.availability || '';

  const socialLinks = [
    profile?.githubUrl && { name: 'GitHub', url: profile.githubUrl, icon: <Github size={16} /> },
    profile?.linkedinUrl && { name: 'LinkedIn', url: profile.linkedinUrl, icon: <Linkedin size={16} /> },
    profile?.leetcodeUrl && { name: 'LeetCode', url: profile.leetcodeUrl, icon: <Code2 size={16} /> },
    profile?.instagramUrl && { name: 'Instagram', url: profile.instagramUrl, icon: <Instagram size={16} /> },
  ].filter(Boolean);

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (submitStatus === 'loading') return;

    if (formData.message.trim().length < 10) {
      setSubmitStatus('error');
      setSubmitMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitStatus('loading');
    setSubmitMsg('');
    try {
      await contactApi.send(formData);
      setSubmitStatus('success');
      setSubmitMsg('Message received. Thank you for reaching out.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setSubmitStatus('error');
      setSubmitMsg(err.message || 'Unable to send message right now.');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem 0.95rem',
    borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--bg-void)',
    border: '1px solid var(--border-medium)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-base)',
    outline: 'none',
    fontFamily: 'var(--font-sans)',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 'var(--text-xs)',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
    marginBottom: '0.45rem',
  };

  return (
    <section id="contact" className="section-band section-band-alt">
      <div className="container-custom">
        <SectionHeader
          index="07"
          eyebrow="Contact"
          title="Start a"
          accentTitle="Conversation"
          subtitle="Open to machine learning collaborations, software engineering opportunities, and technical discussions."
        />

        <div className="contact-split-grid">
          {/* Left Column: Direct Channels */}
          <Reveal delay={60}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {email && (
                <div className="surface-panel" style={{ padding: '1.75rem' }}>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Direct Email
                  </span>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-void)',
                      border: '1px solid var(--border-subtle)',
                      marginBottom: '1.1rem',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-sm)',
                        color: 'var(--text-primary)',
                        wordBreak: 'break-all',
                      }}
                    >
                      {email}
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={copied ? 'Email copied' : 'Copy email address'}
                      title="Copy email to clipboard"
                      className="btn-ghost"
                      style={{ flexShrink: 0 }}
                    >
                      {copied ? (
                        <>
                          <Check size={14} color="var(--accent-emerald)" />
                          <span style={{ color: 'var(--accent-emerald)' }}>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a href={`mailto:${email}`} className="btn-secondary" style={{ width: '100%' }}>
                    <Mail size={15} />
                    <span>Open Email Client</span>
                  </a>
                </div>
              )}

              {(location || phone || availability) && (
                <div
                  style={{
                    padding: '1.25rem 0',
                    borderTop: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  {phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      <Phone size={15} color="var(--accent-cyan)" />
                      <a href={`tel:${phone.replace(/\s+/g, '')}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                        {phone}
                      </a>
                    </div>
                  )}
                  {location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      <MapPin size={15} color="var(--accent-cyan)" />
                      <span>Based in {location}</span>
                    </div>
                  )}
                  {availability && (
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      Status: <span style={{ color: 'var(--accent-emerald)' }}>{availability}</span>
                    </div>
                  )}
                </div>
              )}

              {socialLinks.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  {socialLinks.map((s) => (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      {s.icon}
                      <span>{s.name}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* Right Column: Contact Form */}
          <Reveal delay={140}>
            <div className="surface-panel" style={{ padding: 'clamp(1.5rem, 3.5vw, 2.25rem)' }}>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-xl)',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '0.4rem',
                }}
              >
                Send a Message
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Messages are stored directly in the portfolio inbox for review.
              </p>

              <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <label htmlFor="contact-name" style={labelStyle}>
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" style={labelStyle}>
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      placeholder="you@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" style={labelStyle}>
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="Collaboration, engineering role, or inquiry"
                    value={formData.subject}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" style={labelStyle}>
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    minLength={10}
                    rows={5}
                    placeholder="Share a brief note about what you'd like to discuss..."
                    value={formData.message}
                    onChange={handleChange}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitStatus === 'loading'}
                  style={{ width: '100%', marginTop: '0.25rem' }}
                >
                  <Send size={15} />
                  <span>{submitStatus === 'loading' ? 'Sending…' : 'Send Message'}</span>
                </button>

                {submitStatus === 'success' && (
                  <div
                    role="status"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'rgba(52, 211, 153, 0.08)',
                      border: '1px solid rgba(52, 211, 153, 0.25)',
                      color: 'var(--accent-emerald)',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <Check size={15} />
                    <span>{submitMsg}</span>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div
                    role="alert"
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'rgba(248, 113, 113, 0.08)',
                      border: '1px solid rgba(248, 113, 113, 0.25)',
                      color: 'var(--accent-danger)',
                      fontSize: 'var(--text-sm)',
                      textAlign: 'center',
                    }}
                  >
                    {submitMsg}
                  </div>
                )}
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
