import React from 'react';
import { Calendar, MapPin, GraduationCap } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

function formatYearRange(startYear, endYear, current) {
  if (!startYear && !endYear) return '';
  if (current) return `${startYear} – Present`;
  if (startYear && endYear && startYear === endYear) return String(startYear);
  if (startYear && endYear) return `${startYear} – ${endYear}`;
  return String(startYear || endYear);
}

export default function Education() {
  const { education, loading } = usePortfolio();

  return (
    <section id="education" className="section-band section-band-alt">
      <div className="container-custom">
        <SectionHeader
          index="05"
          eyebrow="Academic Background"
          title="Education &"
          accentTitle="Qualifications"
          subtitle="Computer science coursework and foundational academic training."
        />

        {loading && education.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading education…</p>
        ) : education.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
            No education records published yet.
          </p>
        ) : (
          <div className="editorial-timeline" style={{ maxWidth: '880px' }}>
            {education.map((item, idx) => {
              const range = formatYearRange(item.startYear, item.endYear, item.current);
              return (
                <Reveal key={item.id} delay={Math.min(idx * 65, 195)}>
                  <article className="editorial-timeline-node surface-panel" style={{ padding: '1.75rem' }}>
                    <span
                      className="editorial-timeline-dot"
                      aria-hidden="true"
                      style={{
                        borderColor: item.current || idx === 0 ? 'var(--accent-cyan)' : 'var(--border-medium)',
                      }}
                    />

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        flexWrap: 'wrap',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'var(--text-xl)',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: '0.3rem',
                          }}
                        >
                          {item.degree}
                          {item.field ? ` — ${item.field}` : ''}
                        </h3>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.85rem',
                            flexWrap: 'wrap',
                            fontSize: 'var(--text-sm)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                            {item.logoUrl ? (
                              <img
                                src={item.logoUrl}
                                alt={item.institution}
                                loading="lazy"
                                style={{ width: '18px', height: '18px', objectFit: 'contain', borderRadius: '4px' }}
                              />
                            ) : (
                              <GraduationCap size={15} color="var(--accent-cyan)" />
                            )}
                            <span>{item.institution}</span>
                          </span>

                          {item.location && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                              <MapPin size={13} />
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
                            color: item.current ? 'var(--accent-cyan)' : 'var(--text-muted)',
                          }}
                        >
                          <Calendar size={13} />
                          <span>{range}</span>
                        </span>
                      )}
                    </div>

                    {/* Optional factual metadata (never fabricated) */}
                    {(item.current || item.board || item.grade) && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                        {item.current && (
                          <span
                            className="badge-tech"
                            style={{ color: 'var(--accent-emerald)', borderColor: 'rgba(52, 211, 153, 0.25)' }}
                          >
                            Currently enrolled
                          </span>
                        )}
                        {item.board && <span className="badge-tech">Board: {item.board}</span>}
                        {item.grade && <span className="badge-tech">Grade: {item.grade}</span>}
                      </div>
                    )}

                    {item.description && (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                        {item.description}
                      </p>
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
