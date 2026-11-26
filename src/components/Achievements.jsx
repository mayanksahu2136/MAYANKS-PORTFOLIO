import React, { useState, useMemo, useEffect } from 'react';
import { Award, Trophy, ExternalLink, FileText, Eye, X, Calendar } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

function isPdf(url = '') {
  return url.toLowerCase().endsWith('.pdf');
}

function formatIssueDate(d) {
  if (!d) return null;
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function Achievements() {
  const { achievements, certifications, loading } = usePortfolio();
  const [activeTab, setActiveTab] = useState('all');
  const [certFilter, setCertFilter] = useState('All');
  const [previewCert, setPreviewCert] = useState(null);

  const certCategories = useMemo(() => {
    const unique = [...new Set(certifications.map((c) => c.category).filter(Boolean))];
    return ['All', ...unique];
  }, [certifications]);

  const filteredCerts = useMemo(
    () => (certFilter === 'All' ? certifications : certifications.filter((c) => c.category === certFilter)),
    [certifications, certFilter]
  );

  useEffect(() => {
    if (!previewCert) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewCert]);

  return (
    <section id="achievements" className="section-band">
      <div className="container-custom">
        <SectionHeader
          index="06"
          eyebrow="Milestones & Credentials"
          title="Achievements &"
          accentTitle="Certifications"
          subtitle="Verified competition honors, awards, and technical credentials managed dynamically via the portfolio database."
        />

        {/* View Switcher Tabs */}
        <Reveal delay={40}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              marginBottom: '2.5rem',
              paddingBottom: '0.85rem',
              borderBottom: '1px solid var(--border-subtle)',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              aria-pressed={activeTab === 'all'}
              className={activeTab === 'all' ? 'btn-outline' : 'btn-ghost'}
            >
              <span>All Records</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              aria-pressed={activeTab === 'achievements'}
              className={activeTab === 'achievements' ? 'btn-outline' : 'btn-ghost'}
            >
              <Trophy size={15} />
              <span>Achievements ({achievements.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('certifications')}
              aria-pressed={activeTab === 'certifications'}
              className={activeTab === 'certifications' ? 'btn-outline' : 'btn-ghost'}
            >
              <Award size={15} />
              <span>Certifications ({certifications.length})</span>
            </button>
          </div>
        </Reveal>

        {loading && achievements.length === 0 && certifications.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading credentials…</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
            {/* Achievements Ledger */}
            {(activeTab === 'all' || activeTab === 'achievements') && (
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '1.25rem',
                  }}
                >
                  Honors &amp; Competitions
                </h3>

                {achievements.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                    No achievements published yet.
                  </p>
                ) : (
                  <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    {achievements.map((item, idx) => (
                      <Reveal key={item.id} delay={Math.min(idx * 50, 180)}>
                        <article
                          style={{
                            padding: '1.5rem 0',
                            borderBottom: '1px solid var(--border-subtle)',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                            gap: '1.25rem',
                            alignItems: 'start',
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                              <span
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 'var(--text-xs)',
                                  color: 'var(--accent-warm)',
                                  fontWeight: 600,
                                }}
                              >
                                {item.year}
                              </span>
                              <span className="badge-tech" style={{ textTransform: 'capitalize' }}>
                                {item.type}
                              </span>
                            </div>

                            <h4
                              style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 'var(--text-lg)',
                                fontWeight: 600,
                                color: 'var(--text-primary)',
                                marginBottom: '0.25rem',
                              }}
                            >
                              {item.title}
                            </h4>

                            {item.event && (
                              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--accent-cyan)' }}>
                                {item.event}
                              </span>
                            )}
                          </div>

                          <div>
                            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                              {item.description}
                            </p>

                            {(item.imageUrl || item.link) && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
                                {item.imageUrl && (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    loading="lazy"
                                    style={{
                                      width: '64px',
                                      height: '44px',
                                      objectFit: 'cover',
                                      borderRadius: 'var(--radius-sm)',
                                      border: '1px solid var(--border-subtle)',
                                    }}
                                  />
                                )}
                                {item.link && (
                                  <a
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-ghost"
                                  >
                                    <span>View Reference</span>
                                    <ExternalLink size={13} />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Certifications Archive */}
            {(activeTab === 'all' || activeTab === 'certifications') && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    marginBottom: '1.5rem',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-xl)',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Technical Certifications
                  </h3>

                  {certCategories.length > 1 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {certCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCertFilter(cat)}
                          aria-pressed={certFilter === cat}
                          className={certFilter === cat ? 'btn-outline' : 'btn-ghost'}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filteredCerts.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                    No certifications published in this category yet.
                  </p>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                      gap: '1.25rem',
                    }}
                  >
                    {filteredCerts.map((cert, idx) => {
                      const issued = formatIssueDate(cert.issueDate);
                      return (
                        <Reveal key={cert.id} delay={Math.min(idx * 45, 180)}>
                          <article
                            className="surface-panel"
                            style={{
                              padding: '1.5rem',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '1rem',
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.5rem',
                                  marginBottom: '0.75rem',
                                }}
                              >
                                <span className="badge-tech">{cert.category}</span>
                                {issued && (
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.3rem',
                                      fontFamily: 'var(--font-mono)',
                                      fontSize: 'var(--text-xs)',
                                      color: 'var(--text-muted)',
                                    }}
                                  >
                                    <Calendar size={12} />
                                    <span>{issued}</span>
                                  </span>
                                )}
                              </div>

                              <h4
                                style={{
                                  fontFamily: 'var(--font-display)',
                                  fontSize: 'var(--text-lg)',
                                  fontWeight: 600,
                                  color: 'var(--text-primary)',
                                  marginBottom: '0.3rem',
                                }}
                              >
                                {cert.title}
                              </h4>

                              <span style={{ display: 'block', fontSize: 'var(--text-sm)', color: 'var(--accent-cyan)', marginBottom: '0.6rem' }}>
                                {cert.issuer}
                              </span>

                              {cert.description && (
                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                                  {cert.description}
                                </p>
                              )}

                              {cert.credentialId && (
                                <p
                                  style={{
                                    marginTop: '0.6rem',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: 'var(--text-xs)',
                                    color: 'var(--text-muted)',
                                  }}
                                >
                                  Credential ID: {cert.credentialId}
                                </p>
                              )}
                            </div>

                            {/* Only render real uploaded file preview or verification link when present */}
                            {(cert.fileUrl || cert.verificationUrl) && (
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  flexWrap: 'wrap',
                                  paddingTop: '0.85rem',
                                  borderTop: '1px solid var(--border-subtle)',
                                }}
                              >
                                {cert.fileUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewCert(cert)}
                                    className="btn-outline"
                                  >
                                    {isPdf(cert.fileUrl) ? <FileText size={14} /> : <Eye size={14} />}
                                    <span>View Certificate</span>
                                  </button>
                                )}

                                {cert.verificationUrl && (
                                  <a
                                    href={cert.verificationUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-ghost"
                                  >
                                    <span>Verify</span>
                                    <ExternalLink size={13} />
                                  </a>
                                )}
                              </div>
                            )}
                          </article>
                        </Reveal>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Real Uploaded Certificate Preview Modal (PDF or Image) */}
      {previewCert && previewCert.fileUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-preview-title"
          onClick={() => setPreviewCert(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            backgroundColor: 'rgba(4, 5, 7, 0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <div
            className="surface-panel editorial-modal-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '820px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              padding: '1.5rem',
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-editorial)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1rem',
              }}
            >
              <div>
                <h3
                  id="cert-preview-title"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  {previewCert.title}
                </h3>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {previewCert.issuer}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <a
                  href={previewCert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <span>Open Original</span>
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="btn-icon"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, minHeight: '360px', overflow: 'auto', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-void)' }}>
              {isPdf(previewCert.fileUrl) ? (
                <iframe
                  src={previewCert.fileUrl}
                  title={previewCert.title}
                  style={{ width: '100%', height: '65vh', border: 'none', display: 'block' }}
                />
              ) : (
                <img
                  src={previewCert.fileUrl}
                  alt={previewCert.title}
                  style={{ maxWidth: '100%', maxHeight: '70vh', margin: '0 auto', display: 'block', objectFit: 'contain' }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
