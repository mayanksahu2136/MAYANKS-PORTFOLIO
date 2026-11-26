import React from 'react';
import { MapPin, Mail, CheckCircle2 } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

export default function About() {
  const { profile, loading } = usePortfolio();

  const bioParagraphs = [];
  if (profile?.bio) bioParagraphs.push(profile.bio);
  if (profile?.detailedBio) {
    profile.detailedBio
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach((p) => bioParagraphs.push(p));
  }

  return (
    <section id="about" className="section-band section-band-alt">
      <div className="container-custom">
        <SectionHeader
          index="01"
          eyebrow="About"
          title="Background &"
          accentTitle="Engineering Craft"
          subtitle="A closer look at how I approach machine learning research, software architecture, and practical digital problem solving."
        />

        <div className="about-editorial-grid">
          {/* Left Sticky Metadata Column */}
          <Reveal delay={60}>
            <div
              style={{
                borderTop: '1px solid var(--border-medium)',
                paddingTop: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
              }}
            >
              {profile?.tagline && (
                <blockquote
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    lineHeight: 1.4,
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    borderLeft: '2px solid var(--accent-cyan)',
                    paddingLeft: '1.1rem',
                  }}
                >
                  “{profile.tagline}”
                </blockquote>
              )}

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                {profile?.location && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    <MapPin size={15} color="var(--accent-cyan)" />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile?.availability && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={15} color="var(--accent-emerald)" />
                    <span>{profile.availability}</span>
                  </div>
                )}
                {profile?.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    <Mail size={15} color="var(--text-muted)" />
                    <a
                      href={`mailto:${profile.email}`}
                      style={{ color: 'var(--text-secondary)', textDecoration: 'none', wordBreak: 'break-all' }}
                    >
                      {profile.email}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {/* Right Editorial Narrative Column */}
          <Reveal delay={140}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', maxWidth: '64ch' }}>
              {loading && bioParagraphs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading narrative…</p>
              ) : bioParagraphs.length > 0 ? (
                bioParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontSize: idx === 0 ? 'var(--text-lg)' : 'var(--text-base)',
                      lineHeight: 1.75,
                      color: idx === 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {paragraph}
                  </p>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
                  Profile narrative has not been configured yet.
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
