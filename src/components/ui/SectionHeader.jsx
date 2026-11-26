import React from 'react';
import { Reveal } from '../motion/Motion';

export default function SectionHeader({
  index,
  eyebrow,
  title,
  accentTitle,
  subtitle,
  align = 'left',
}) {
  return (
    <Reveal
      className="editorial-section-header"
      style={{
        textAlign: align,
        marginLeft: align === 'center' ? 'auto' : undefined,
        marginRight: align === 'center' ? 'auto' : undefined,
      }}
    >
      <div
        className="editorial-eyebrow-row"
        style={{
          justifyContent: align === 'center' ? 'center' : 'flex-start',
        }}
      >
        {index && <span className="editorial-index">{index}</span>}
        {index && eyebrow && <span className="editorial-eyebrow-divider" aria-hidden="true" />}
        {eyebrow && <span className="editorial-eyebrow">{eyebrow}</span>}
      </div>

      <h2 className="section-title">
        {title}{' '}
        {accentTitle && <span className="text-accent-editorial">{accentTitle}</span>}
      </h2>

      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </Reveal>
  );
}
