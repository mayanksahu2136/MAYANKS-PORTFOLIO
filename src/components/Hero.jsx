import React, { Component, Suspense, lazy, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Code2,
  MapPin,
  Download,
  Instagram,
  Camera,
} from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { Reveal } from './motion/Motion';
import { resumeApi } from '../lib/api';
import { CAMERA_MODE_OPTIONS, DEFAULT_CAMERA_MODE } from '../world/Camera/cameraModeMeta';

const WorldCanvas = lazy(() => import('../world/WorldCanvas'));

class HeroWorldErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function WorldAtmosphereFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(180deg, #3e586e 0%, #7d919d 42%, #9fb0b9 58%, #30402d 82%, #141a14 100%)',
      }}
    />
  );
}

export default function Hero() {
  const { profile, resume, settings, loading } = usePortfolio();
  const [cameraMode, setCameraMode] = useState(DEFAULT_CAMERA_MODE);
  const [webglActive, setWebglActive] = useState(false);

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

  return (
    <section id="hero" className="hero-world-section">
      {/* Phase 3.1-3.4 Interactive 3D World & Cinematic Camera Experience */}
      <HeroWorldErrorBoundary
        fallback={<WorldAtmosphereFallback />}
        onFallback={() => setWebglActive(false)}
      >
        <Suspense fallback={<WorldAtmosphereFallback />}>
          <WorldCanvas
            cameraMode={cameraMode}
            onWebGLStatusChange={setWebglActive}
          />
        </Suspense>
      </HeroWorldErrorBoundary>

      {/* Subtle directional readability & horizon-edge blending scrim */}
      <div aria-hidden="true" className="hero-world-scrim" />

      <div className="container-custom hero-world-foreground">
        <div className="hero-world-copy">
          <Reveal delay={0}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                flexWrap: 'wrap',
                marginBottom: '1.35rem',
              }}
            >
              {profile?.profileImageUrl && (
                <img
                  src={profile.profileImageUrl}
                  alt={`${name} portrait`}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-full)',
                    objectFit: 'cover',
                    border: '1px solid var(--border-accent)',
                  }}
                />
              )}

              {availability && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.32rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid rgba(52, 211, 153, 0.28)',
                    backgroundColor: 'rgba(13, 15, 20, 0.65)',
                    backdropFilter: 'blur(8px)',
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
                    color: 'var(--text-secondary)',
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
                marginBottom: '0.65rem',
                fontWeight: 500,
              }}
            >
              {title}
            </p>

            <h1 className="hero-display-title" style={{ marginBottom: '1.15rem' }}>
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
                  marginBottom: '1rem',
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
                maxWidth: '52ch',
                marginBottom: '2rem',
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
                marginBottom: '2rem',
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

        {/* Scroll invitation & camera perspective selector */}
        <div className="hero-world-footer">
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
              padding: '0.35rem 0',
            }}
          >
            <span>Scroll to explore</span>
            <ArrowDown size={14} color="var(--accent-cyan)" />
          </a>

          {webglActive && (
            <div
              role="group"
              aria-label="Camera perspective modes"
              className="hero-camera-switcher"
            >
              <span className="hero-camera-icon" aria-hidden="true">
                <Camera size={13} />
              </span>
              {CAMERA_MODE_OPTIONS.map((option) => {
                const isActive = cameraMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    title={option.description}
                    onClick={() => setCameraMode(option.id)}
                    className={`hero-camera-btn ${isActive ? 'is-active' : ''}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
