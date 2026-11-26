import React, { useState, useMemo, useEffect } from 'react';
import { ExternalLink, Github, BookOpen, X, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

function formatStatus(status = '') {
  if (!status) return '';
  return status
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function Projects() {
  const { projects, loading } = usePortfolio();
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const categories = useMemo(() => {
    const unique = [...new Set(projects.map((p) => p.category).filter(Boolean))];
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [projects, filter]
  );

  const featuredProjects = useMemo(() => filtered.filter((p) => p.featured), [filtered]);
  const standardProjects = useMemo(() => filtered.filter((p) => !p.featured), [filtered]);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section id="projects" className="section-band section-band-alt">
      <div className="container-custom">
        <SectionHeader
          index="03"
          eyebrow="Selected Work"
          title="Featured"
          accentTitle="Projects"
          subtitle="Applied machine learning models, developer tools, and full-stack systems loaded dynamically from published records."
        />

        {/* Dynamic Category Filter Bar */}
        {categories.length > 1 && (
          <Reveal delay={40}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '2.5rem',
              }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  aria-pressed={filter === cat}
                  className={filter === cat ? 'btn-outline' : 'btn-ghost'}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>
        )}

        {loading && projects.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading projects…</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
            No published projects available in this category yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Featured Editorial Showcases */}
            {featuredProjects.map((project, idx) => (
              <Reveal key={project.id} delay={Math.min(idx * 70, 210)}>
                <article
                  className="surface-panel featured-project-grid"
                  style={{ overflow: 'hidden' }}
                >
                  {/* Visual / Architectural Plate Column */}
                  <div
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderBottom: '1px solid var(--border-subtle)',
                      minHeight: '260px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {project.thumbnailUrl ? (
                      <img
                        src={project.thumbnailUrl}
                        alt={project.title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          minHeight: '260px',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          padding: '2.25rem',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          background:
                            'linear-gradient(145deg, rgba(20, 23, 32, 1) 0%, rgba(11, 13, 18, 1) 100%)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'var(--text-xs)',
                              color: 'var(--accent-cyan)',
                            }}
                          >
                            {String(idx + 1).padStart(2, '0')} / {project.category}
                          </span>

                          {project.status && (
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 'var(--text-xs)',
                                color:
                                  project.status === 'completed'
                                    ? 'var(--accent-emerald)'
                                    : 'var(--accent-warm)',
                              }}
                            >
                              {formatStatus(project.status)}
                            </span>
                          )}
                        </div>

                        <div style={{ paddingTop: '2.5rem', paddingBottom: '1.5rem' }}>
                          <p
                            style={{
                              fontFamily: 'var(--font-display)',
                              fontSize: 'var(--text-2xl)',
                              fontWeight: 700,
                              lineHeight: 1.15,
                              color: 'var(--text-primary)',
                              letterSpacing: '-0.025em',
                            }}
                          >
                            {project.title}
                          </p>
                        </div>

                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--text-muted)',
                            borderTop: '1px solid var(--border-subtle)',
                            paddingTop: '0.85rem',
                          }}
                        >
                          Featured Case Study
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Editorial Details Column */}
                  <div
                    style={{
                      padding: 'clamp(1.5rem, 3.5vw, 2.5rem)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1.5rem',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          marginBottom: '0.75rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--accent-warm)',
                          }}
                        >
                          Featured
                        </span>
                        <span style={{ color: 'var(--border-medium)' }}>•</span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {project.category}
                        </span>
                        {project.status && (
                          <>
                            <span style={{ color: 'var(--border-medium)' }}>•</span>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 'var(--text-xs)',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {formatStatus(project.status)}
                            </span>
                          </>
                        )}
                      </div>

                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'var(--text-xl)',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          marginBottom: '0.75rem',
                        }}
                      >
                        {project.title}
                      </h3>

                      <p
                        style={{
                          fontSize: 'var(--text-base)',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.7,
                          marginBottom: '1.35rem',
                        }}
                      >
                        {project.shortDesc}
                      </p>

                      {project.technologies?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                          {project.technologies.map((tech) => (
                            <span key={tech} className="badge-tech">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Links (strictly conditional on real URLs) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        flexWrap: 'wrap',
                        paddingTop: '1.25rem',
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          <span>Live Demo</span>
                          <ExternalLink size={14} />
                        </a>
                      )}

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary"
                        >
                          <Github size={14} />
                          <span>Source Code</span>
                        </a>
                      )}

                      {project.longDesc && (
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="btn-ghost"
                        >
                          <BookOpen size={14} />
                          <span>Read Notes</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}

            {/* Standard Projects Grid */}
            {standardProjects.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                  gap: '1.5rem',
                }}
              >
                {standardProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={Math.min(idx * 60, 180)}>
                    <article
                      className="surface-panel"
                      style={{
                        padding: '1.75rem',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1.25rem',
                      }}
                    >
                      <div>
                        {project.thumbnailUrl && (
                          <div
                            style={{
                              marginBottom: '1.25rem',
                              borderRadius: 'var(--radius-md)',
                              overflow: 'hidden',
                              aspectRatio: '16 / 9',
                              backgroundColor: 'var(--bg-elevated)',
                            }}
                          >
                            <img
                              src={project.thumbnailUrl}
                              alt={project.title}
                              loading="lazy"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          </div>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            marginBottom: '0.75rem',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <span style={{ color: 'var(--accent-cyan)' }}>{project.category}</span>
                          {project.status && <span>{formatStatus(project.status)}</span>}
                        </div>

                        <h3
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'var(--text-lg)',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            marginBottom: '0.6rem',
                          }}
                        >
                          {project.title}
                        </h3>

                        <p
                          style={{
                            fontSize: 'var(--text-sm)',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.65,
                            marginBottom: '1.1rem',
                          }}
                        >
                          {project.shortDesc}
                        </p>

                        {project.technologies?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {project.technologies.map((tech) => (
                              <span key={tech} className="badge-tech">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          flexWrap: 'wrap',
                          paddingTop: '1rem',
                          borderTop: '1px solid var(--border-subtle)',
                        }}
                      >
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                          >
                            <span>Demo</span>
                            <ArrowUpRight size={14} />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary"
                          >
                            <Github size={14} />
                            <span>Source</span>
                          </a>
                        )}
                        {project.longDesc && (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="btn-ghost"
                          >
                            <span>Details</span>
                          </button>
                        )}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Case Study / Long Description Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            backgroundColor: 'rgba(4, 5, 7, 0.82)',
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
              maxWidth: '680px',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '2rem',
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-editorial)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                marginBottom: '1.25rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--accent-cyan)',
                  }}
                >
                  {selectedProject.category}
                </span>
                <h3
                  id="project-modal-title"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginTop: '0.25rem',
                  }}
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="btn-icon"
              >
                <X size={18} />
              </button>
            </div>

            {selectedProject.thumbnailUrl && (
              <div
                style={{
                  marginBottom: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={selectedProject.thumbnailUrl}
                  alt={selectedProject.title}
                  style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}

            <p style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', lineHeight: 1.7, marginBottom: '1rem' }}>
              {selectedProject.shortDesc}
            </p>

            {selectedProject.longDesc && (
              <div
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.75,
                  whiteSpace: 'pre-wrap',
                  marginBottom: '1.5rem',
                }}
              >
                {selectedProject.longDesc}
              </div>
            )}

            {selectedProject.technologies?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.5rem' }}>
                {selectedProject.technologies.map((t) => (
                  <span key={t} className="badge-tech">
                    {t}
                  </span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {selectedProject.demoUrl && (
                <a
                  href={selectedProject.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Live Demo</span>
                  <ExternalLink size={14} />
                </a>
              )}
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Github size={14} />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
