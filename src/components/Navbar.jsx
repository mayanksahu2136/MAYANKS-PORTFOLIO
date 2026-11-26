import React, { useState, useEffect, useMemo } from 'react';
import { Menu, X, ArrowUpRight, Download } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { ScrollProgressBar } from './motion/Motion';
import { resumeApi } from '../lib/api';

export default function Navbar() {
  const { profile, resume, settings } = usePortfolio();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const showContact = settings?.contactVisible !== false;
  const resumeAvailable = Boolean(resume && resume.published);

  const navItems = useMemo(() => {
    const items = [
      { label: 'Home', href: '#hero' },
      { label: 'About', href: '#about' },
      { label: 'Skills', href: '#skills' },
      { label: 'Projects', href: '#projects' },
      { label: 'Experience', href: '#experience' },
    ];
    if (showContact) {
      items.push({ label: 'Contact', href: '#contact' });
    }
    return items;
  }, [showContact]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
      const sectionIds = ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'achievements', 'contact'];
      const pos = window.scrollY + 140;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && pos >= el.offsetTop) {
          // Map education/achievements under experience/about nav highlight naturally if not directly in bar
          const mapped =
            sectionIds[i] === 'education' || sectionIds[i] === 'achievements'
              ? 'experience'
              : sectionIds[i];
          setActiveSection(mapped);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const handleResumeDownload = (e) => {
    e.preventDefault();
    window.open(resumeApi.downloadUrl, '_blank', 'noopener,noreferrer');
    setMobileMenuOpen(false);
  };

  const displayName = profile?.name || 'Mayank Sahu';
  const nameParts = displayName.trim().split(/\s+/);
  const initials = nameParts.map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'MS';
  const firstName = nameParts[0] || 'Mayank';
  const lastName = nameParts.slice(1).join(' ');

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="container-custom">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, '#hero')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              textDecoration: 'none',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 'var(--text-lg)',
              letterSpacing: '-0.02em',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(79, 209, 197, 0.08)',
                border: '1px solid rgba(79, 209, 197, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-cyan)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
              }}
            >
              {initials}
            </span>
            <span>
              {firstName}
              {lastName && (
                <>
                  {' '}
                  <span style={{ color: 'var(--accent-cyan)' }}>{lastName}</span>
                </>
              )}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="md-nav" aria-label="Primary navigation">
            {navItems.map((link) => {
              const sectionId = link.href.replace('#', '');
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  style={{
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    textDecoration: 'none',
                    fontSize: 'var(--text-sm)',
                    fontWeight: isActive ? 600 : 500,
                    position: 'relative',
                    padding: '0.35rem 0',
                  }}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        bottom: '-2px',
                        left: 0,
                        right: 0,
                        height: '1.5px',
                        backgroundColor: 'var(--accent-cyan)',
                      }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
            {resumeAvailable && (
              <a
                href={resumeApi.downloadUrl}
                onClick={handleResumeDownload}
                className="desktop-resume-btn btn-outline"
                aria-label={`Download ${resume.originalName || 'Resume PDF'}`}
                title={resume.originalName ? `Download ${resume.originalName}` : 'Download Resume'}
              >
                <Download size={14} />
                <span>Resume</span>
              </a>
            )}

            {showContact && (
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, '#contact')}
                className="desktop-cta-btn btn-primary"
              >
                <span>Get In Touch</span>
                <ArrowUpRight size={15} />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              className="mobile-toggle-btn btn-icon"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Progress */}
      <ScrollProgressBar />

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-dropdown-menu editorial-modal-enter"
          style={{
            position: 'fixed',
            top: '68px',
            left: 0,
            right: 0,
            backgroundColor: 'rgba(7, 8, 11, 0.98)',
            borderBottom: '1px solid var(--border-medium)',
            padding: '1.25rem 1.25rem 1.75rem',
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            maxHeight: 'calc(100vh - 68px)',
            overflowY: 'auto',
            zIndex: 59,
          }}
        >
          {[
            ...navItems,
            { label: 'Education', href: '#education' },
            { label: 'Credentials', href: '#achievements' },
          ].map((link) => {
            const sectionId = link.href.replace('#', '');
            const isActive = activeSection === sectionId;
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isActive ? 'rgba(79, 209, 197, 0.08)' : 'transparent',
                  color: isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
                  textDecoration: 'none',
                  fontSize: 'var(--text-base)',
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-cyan)',
                    }}
                  />
                )}
              </a>
            );
          })}

          <div
            style={{
              marginTop: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            {resumeAvailable && (
              <a
                href={resumeApi.downloadUrl}
                onClick={handleResumeDownload}
                className="btn-outline"
                aria-label="Download Resume PDF"
                style={{ width: '100%' }}
              >
                <Download size={15} />
                <span>Download Resume</span>
              </a>
            )}
            {showContact && (
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, '#contact')}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <span>Get In Touch</span>
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
