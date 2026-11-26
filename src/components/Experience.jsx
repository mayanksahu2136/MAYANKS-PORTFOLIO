import React from 'react';
import { Calendar, MapPin, Building2, CheckCircle2, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

function formatDateRange(startDate, endDate, current) {
  const fmt = (d) => {
    if (!d) return '';
    const date = new Date(d);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };
  const start = fmt(startDate);
  const end = current ? 'Present' : fmt(endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

export default function Experience() {
  const { experience, loading } = usePortfolio();

  return (
    <section id="experience" className="section-band">
      <div className="container-custom">
        <SectionHeader
          index="04"
          eyebrow="Experience"
          title="Applied"
          accentTitle="Experience"
          subtitle="Research internships and engineering engagements recorded directly in the portfolio system."
        />

        {loading && experience.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading experience…</p>
        ) : experience.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
            No experience records published yet.
          </p>
        ) : (
          <div className="editorial-timeline" style={{ maxWidth: '880px' }}>
            {experience.map((item, idx) => {
              const range = formatDateRange(item.startDate, item.endDate, item.current);
              return (
                <Reveal key={item.id} delay={Math.min(idx * 70, 210)}>
                  <article className="editorial-timeline-node surface-panel" style={{ padding: '2rem' }}>
                    <span className="editorial-timeline-dot" aria-hidden="true" />

                    {/* Top Meta Row */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        flexWrap: 'wrap',
                        marginBottom: '1rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                          <h3
                            style={{
                              fontFamily: 'var(--font-display)',
                              fontSize: 'var(--text-xl)',
                              fontWeight: 700,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {item.title}
                          </h3>
                          {item.employmentType && (
                            <span className="badge-tech" style={{ textTransform: 'capitalize' }}>
                              {item.employmentType}
                            </span>
                          )}
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            flexWrap: 'wrap',
                            fontSize: 'var(--text-sm)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                            {item.logoUrl ? (
                              <img
                                src={item.logoUrl}
                                alt={item.organization}
                                loading="lazy"
                                style={{ width: '18px', height: '18px', objectFit: 'contain', borderRadius: '4px' }}
                              />
                            ) : (
                              <Building2 size={15} color="var(--accent-cyan)" />
                            )}
                            {item.websiteUrl ? (
                              <a
                                href={item.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                              >
                                <span>{item.organization}</span>
                                <ExternalLink size={12} color="var(--text-muted)" />
                              </a>
                            ) : (
                              <span>{item.organization}</span>
                            )}
                          </span>

                          {item.location && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
                              <MapPin size={14} />
                              <span>{item.location}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {range && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--accent-cyan)',
                          }}
                        >
                          <Calendar size={13} />
                          <span>{range}</span>
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p
                      style={{
                        fontSize: 'var(--text-base)',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.7,
                        marginBottom: item.responsibilities?.length ? '1.25rem' : '1rem',
                      }}
                    >
                      {item.description}
                    </p>

                    {/* Responsibilities */}
                    {item.responsibilities?.length > 0 && (
                      <div style={{ marginBottom: '1.25rem' }}>
                        <span
                          style={{
                            display: 'block',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--text-muted)',
                            marginBottom: '0.6rem',
                          }}
                        >
                          Key Responsibilities
                        </span>
                        <ul
                          style={{
                            listStyle: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem',
                          }}
                        >
                          {item.responsibilities.map((point, idx) => (
                            <li
                              key={idx}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '0.55rem',
                                fontSize: 'var(--text-sm)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <CheckCircle2
                                size={15}
                                color="var(--accent-cyan)"
                                style={{ marginTop: '0.2rem', flexShrink: 0 }}
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Technologies */}
                    {item.technologies?.length > 0 && (
                      <div
                        style={{
                          paddingTop: '1rem',
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        {item.technologies.map((tech) => (
                          <span key={tech} className="badge-tech">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
