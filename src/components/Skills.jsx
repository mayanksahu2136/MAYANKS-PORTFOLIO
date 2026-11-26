import React, { useState, useMemo } from 'react';
import { Code2, Globe, BrainCircuit, Database, Wrench, Layers } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import SectionHeader from './ui/SectionHeader';
import { Reveal } from './motion/Motion';

function getCategoryIcon(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('language')) return <Code2 size={16} color="var(--accent-cyan)" />;
  if (lower.includes('ai') || lower.includes('ml') || lower.includes('machine')) {
    return <BrainCircuit size={16} color="var(--accent-warm)" />;
  }
  if (lower.includes('web')) return <Globe size={16} color="var(--accent-cyan)" />;
  if (lower.includes('data')) return <Database size={16} color="var(--accent-emerald)" />;
  if (lower.includes('tool') || lower.includes('platform')) return <Wrench size={16} color="var(--text-secondary)" />;
  return <Layers size={16} color="var(--accent-cyan)" />;
}

export default function Skills() {
  const { skillCategories, loading } = usePortfolio();
  const [selectedId, setSelectedId] = useState('all');

  const visibleCategories = useMemo(
    () => (selectedId === 'all' ? skillCategories : skillCategories.filter((c) => c.id === selectedId)),
    [skillCategories, selectedId]
  );

  return (
    <section id="skills" className="section-band">
      <div className="container-custom">
        <SectionHeader
          index="02"
          eyebrow="Capabilities"
          title="Technical"
          accentTitle="Stack"
          subtitle="Languages, machine learning frameworks, web technologies, and databases organized from live portfolio records."
        />

        {/* Category Filter Bar */}
        {skillCategories.length > 0 && (
          <Reveal delay={40}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '2rem',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedId('all')}
                aria-pressed={selectedId === 'all'}
                className={selectedId === 'all' ? 'btn-outline' : 'btn-ghost'}
              >
                All Domains
              </button>

              {skillCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedId(cat.id)}
                  aria-pressed={selectedId === cat.id}
                  className={selectedId === cat.id ? 'btn-outline' : 'btn-ghost'}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </Reveal>
        )}

        {/* Editorial Ledger Rows */}
        {loading && skillCategories.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>Loading capabilities…</p>
        ) : visibleCategories.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
            No skill categories published yet.
          </p>
        ) : (
          <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
            {visibleCategories.map((cat, idx) => (
              <Reveal key={cat.id} delay={Math.min(idx * 55, 220)}>
                <div className="skill-ledger-row">
                  {/* Left: Index & Category Name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-muted)',
                        minWidth: '1.5rem',
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {getCategoryIcon(cat.name)}
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-lg)',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {cat.name}
                    </h3>
                  </div>

                  {/* Right: Clean Skill Labels */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                    {(cat.skills || []).map((skill) => (
                      <span
                        key={skill.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.45rem 0.9rem',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-primary)',
                          fontSize: 'var(--text-sm)',
                          fontWeight: 500,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--accent-cyan)',
                          }}
                        />
                        <span>{skill.name}</span>
                      </span>
                    ))}
                    {(!cat.skills || cat.skills.length === 0) && (
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                        No skills listed in this domain yet.
                      </span>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
