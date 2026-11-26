import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  profileApi,
  projectsApi,
  skillsApi,
  experienceApi,
  educationApi,
  certificationsApi,
  achievementsApi,
  resumeApi,
  settingsApi,
} from '../lib/api';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState({
    profile: null,
    projects: [],
    skillCategories: [],
    experience: [],
    education: [],
    certifications: [],
    achievements: [],
    resume: null,
    settings: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled([
        profileApi.get(),
        projectsApi.getAll(),
        skillsApi.getAll(),
        experienceApi.getAll(),
        educationApi.getAll(),
        certificationsApi.getAll(),
        achievementsApi.getAll(),
        resumeApi.get(),
        settingsApi.get(),
      ]);

      const [
        profileRes,
        projectsRes,
        skillsRes,
        expRes,
        eduRes,
        certsRes,
        achRes,
        resumeRes,
        settingsRes,
      ] = results;

      // Resume 404 is valid when no resume is published yet; only flag major API failure if profile & settings & core sections all reject
      const coreFailures = [profileRes, projectsRes, skillsRes, expRes, eduRes].filter(
        (r) => r.status === 'rejected'
      );

      if (coreFailures.length === 5) {
        setError('Unable to reach portfolio services. Please ensure the backend server is running.');
      }

      const nextProfile = profileRes.status === 'fulfilled' ? profileRes.value : null;
      const nextSettings = settingsRes.status === 'fulfilled' ? settingsRes.value : null;

      setData({
        profile: nextProfile,
        projects: projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value) ? projectsRes.value : [],
        skillCategories: skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value) ? skillsRes.value : [],
        experience: expRes.status === 'fulfilled' && Array.isArray(expRes.value) ? expRes.value : [],
        education: eduRes.status === 'fulfilled' && Array.isArray(eduRes.value) ? eduRes.value : [],
        certifications: certsRes.status === 'fulfilled' && Array.isArray(certsRes.value) ? certsRes.value : [],
        achievements: achRes.status === 'fulfilled' && Array.isArray(achRes.value) ? achRes.value : [],
        resume: resumeRes.status === 'fulfilled' ? resumeRes.value : null,
        settings: nextSettings,
      });

      // Keep document metadata synced with CMS settings
      if (nextSettings?.seoTitle || nextSettings?.siteTitle || nextProfile?.name) {
        document.title =
          nextSettings?.seoTitle ||
          nextSettings?.siteTitle ||
          `${nextProfile.name} | ${nextProfile.title}`;
      }
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && (nextSettings?.seoDesc || nextSettings?.siteDescription)) {
        metaDesc.setAttribute('content', nextSettings.seoDesc || nextSettings.siteDescription);
      }
    } catch (err) {
      setError(err.message || 'Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <PortfolioContext.Provider value={{ ...data, loading, error, refresh: fetchAll }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
