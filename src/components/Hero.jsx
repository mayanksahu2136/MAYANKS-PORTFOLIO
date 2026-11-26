import React from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Code2,
  MapPin,
  Download,
  Instagram,
  Layers,
} from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { Reveal } from './motion/Motion';
import { resumeApi } from '../lib/api';

export default function Hero() {
  const { profile, resume, projects, skillCategories, settings, loading } = usePortfolio();

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const name = profile?.name || 'Mayank Sahu';
  const title = profile?.title || 'AI/ML Developer & Software Engineer';
  const tagline = profile?.tagline || '';
  const bio = profile?.bio || '';
  const location = profile?.location || settings?.location;
  const availability = profile?.availability;
  const resumeAvailable = Boolean(resume && resume.published);
  const showContact = settings?.contactVisible !== false;

  const socials = [
    profile?.githubUrl && { name: 'GitHub', url: profile.githubUrl, icon: <Github size={16} /> },
    profile?.linkedinUrl && { name: 'LinkedIn', url: profile.linkedinUrl, icon: <Linkedin size={16} /> },
    profile?.leetcodeUrl && { name: 'LeetCode', url: profile.leetcodeUrl, icon: <Code2 size={16} /> },
    profile?.instagramUrl && { name: 'Instagram', url: profile.instagramUrl, icon: <Instagram size={16} /> },
  ].filter(Boolean);

  const totalSkillsCount = skillCategories.reduce((sum, cat) => sum + (cat.skills?.length || 0), 0);

  return (
    <section
      id="hero"
      className="atelier-atmosphere"
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - var(--navbar-height))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: 'clamp(3.5rem, 6vw, 5.5rem)',
        paddingBottom: 'clamp(3rem, 5vw, 4.5rem)',
      }}
    >
      <div className="container-custom" style={{ width: '100%' }}>
        <div className="hero-split-grid">
          {/* Left Column: Editorial Identity & Actions */}
          <div>
            <Reveal delay={0}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  marginBottom: '1.75rem',
                }}
              >
                {availability && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.32rem 0.85rem',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid rgba(52, 211, 153, 0.25)',
                      backgroundColor: 'rgba(52, 211, 153, 0.06)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--accent-emerald)',
                    }}
                  >
                    <span
                      className="animate-pulse-subtle"
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent-emerald)',
                      }}
                    />
                    <span>{availability}</span>
                  </span>
                )}

                {location && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <MapPin size={13} />
                    <span>{location}</span>
                  </span>
                )}
              </div>
            </Reveal>

            <Reveal delay={80}>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-title-mono)',
                  color: 'var(--accent-cyan)',
                  marginBottom: '0.75rem',
                  fontWeight: 500,
                }}
              >
                {title}
              </p>

              <h1 className="hero-display-title" style={{ marginBottom: '1.35rem' }}>
                {name}
              </h1>
            </Reveal>

            {tagline && (
              <Reveal delay={160}>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    lineHeight: 1.45,
                    color: 'var(--text-primary)',
                    maxWidth: '34ch',
                    marginBottom: '1.15rem',
                    fontWeight: 500,
                  }}
                >
                  {tagline}
                </p>
              </Reveal>
            )}

            <Reveal delay={220}>
              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  maxWidth: '56ch',
                  marginBottom: '2.25rem',
                }}
              >
                {loading && !bio
                  ? 'Loading profile details…'
                  : bio || 'Designing machine learning systems and production software engineering solutions.'}
              </p>
            </Reveal>

            {/* Primary & Secondary CTAs */}
            <Reveal delay={280}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                  marginBottom: '2.25rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="btn-primary"
                >
                  <span>Explore Work</span>
                  <ArrowDown size={15} />
                </button>

                {showContact && (
                  <button
                    type="button"
                    onClick={() => scrollTo('contact')}
                    className="btn-secondary"
                  >
                    <span>Get In Touch</span>
                    <ArrowUpRight size={15} />
                  </button>
                )}

                {resumeAvailable && (
                  <a
                    href={resumeApi.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline"
                  >
                    <Download size={14} />
                    <span>Resume</span>
                  </a>
                )}
              </div>
            </Reveal>

            {/* Minimalist Social Bar */}
            {socials.length > 0 && (
              <Reveal delay={340}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.35rem', flexWrap: 'wrap' }}>
                  {socials.map((s) => (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.name} profile`}
                      className="social-icon-link"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        color: 'var(--text-secondary)',
                        textDecoration: 'none',
                        fontSize: 'var(--text-sm)',
                      }}
                    >
                      {s.icon}
                      <span>{s.name}</span>
                    </a>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          {/* Right Column: Real Uploaded Portrait OR Architectural Dossier Frame */}
          <Reveal delay={180} direction="left">
            {profile?.profileImageUrl ? (
              <div
                className="surface-panel"
                style={{
                  padding: '0.85rem',
                  maxWidth: '420px',
                  marginLeft: 'auto',
                  marginRight: 'auto',
                  boxShadow: 'var(--shadow-editorial)',
                }}
              >
                <div
                  style={{
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    aspectRatio: '4 / 5',
                    backgroundColor: 'var(--bg-elevated)',
                    position: 'relative',
                  }}
                >
                  <img
                    src={profile.profileImageUrl}
                    alt={`${name} — ${title}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>{name}</span>
                  <span>{location || 'India'}</span>
                </div>
              </div>
            ) : (
              <div
                className="surface-panel"
                style={{
                  padding: '2rem',
                  maxWidth: '460px',
                  marginLeft: 'auto',
                  marginRight: 'auto',
                  background:
                    'linear-gradient(160deg, rgba(20, 23, 32, 0.92) 0%, rgba(13, 15, 20, 0.96) 100%)',
                  boxShadow: 'var(--shadow-editorial)',
                }}
              >
                {/* Header strip */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '1.25rem',
                    borderBottom: '1px solid var(--border-subtle)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Layers size={15} color="var(--accent-cyan)" />
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Engineering Profile
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--accent-warm)',
                    }}
                  >
                    Portfolio Index
                  </span>
                </div>

                {/* Live focus breakdown from DB categories & projects */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-muted)',
                        marginBottom: '0.35rem',
                      }}
                    >
                      Primary Discipline
                    </span>
                    <p
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-lg)',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {title}
                    </p>
                  </div>

                  {skillCategories.length > 0 && (
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-muted)',
                          marginBottom: '0.55rem',
                        }}
                      >
                        Active Technical Domains ({skillCategories.length})
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {skillCategories.map((cat) => (
                          <span key={cat.id} className="badge-tech">
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '1rem',
                      paddingTop: '1.25rem',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        Published Projects
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'var(--text-xl)',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                        }}
                      >
                        {projects.length}
                      </span>
                    </div>

                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        Indexed Skills
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'var(--text-xl)',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                        }}
                      >
                        {totalSkillsCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Scroll invitation link */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('about');
            }}
            aria-label="Scroll to About section"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              textDecoration: 'none',
              padding: '0.35rem 0.75rem',
            }}
          >
            <span>Scroll to explore</span>
            <ArrowDown size={14} color="var(--accent-cyan)" />
          </a>
        </div>
      </div>
    </section>
  );
}
