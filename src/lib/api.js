// API base URL — in development, Vite proxies /api to localhost:4000
const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

function requestForm(path, options = {}) {
  const url = `${API_BASE}${path}`;
  return fetch(url, { credentials: 'include', ...options }).then(async (res) => {
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  });
}

// Auth
export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

// Profile
export const profileApi = {
  get: () => request('/profile'),
  update: (data) => request('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  uploadImage: (file) => {
    const fd = new FormData(); fd.append('image', file);
    return requestForm('/profile/image', { method: 'POST', body: fd });
  },
};

// Projects
export const projectsApi = {
  getAll: () => request('/projects'),
  getAllAdmin: () => request('/projects/all'),
  getById: (id) => request(`/projects/${id}`),
  create: (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
};

// Skills
export const skillsApi = {
  getAll: () => request('/skills'),
  getAllAdmin: () => request('/skills/all'),
  createCategory: (data) => request('/skills/category', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => request(`/skills/category/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => request(`/skills/category/${id}`, { method: 'DELETE' }),
  createSkill: (data) => request('/skills', { method: 'POST', body: JSON.stringify(data) }),
  updateSkill: (id, data) => request(`/skills/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSkill: (id) => request(`/skills/${id}`, { method: 'DELETE' }),
};

// Experience
export const experienceApi = {
  getAll: () => request('/experience'),
  getAllAdmin: () => request('/experience/all'),
  create: (data) => request('/experience', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/experience/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/experience/${id}`, { method: 'DELETE' }),
};

// Education
export const educationApi = {
  getAll: () => request('/education'),
  getAllAdmin: () => request('/education/all'),
  create: (data) => request('/education', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/education/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/education/${id}`, { method: 'DELETE' }),
};

// Certifications
export const certificationsApi = {
  getAll: () => request('/certifications'),
  getAllAdmin: () => request('/certifications/all'),
  create: (data) => request('/certifications', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/certifications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/certifications/${id}`, { method: 'DELETE' }),
};

// Achievements
export const achievementsApi = {
  getAll: () => request('/achievements'),
  getAllAdmin: () => request('/achievements/all'),
  create: (data) => request('/achievements', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/achievements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/achievements/${id}`, { method: 'DELETE' }),
};

// Resume
export const resumeApi = {
  get: () => request('/resume'),
  getAll: () => request('/resume/all'),
  upload: (file, description = '', versionNotes = '') => {
    const fd = new FormData();
    fd.append('resume', file);
    fd.append('description', description);
    fd.append('versionNotes', versionNotes);
    return requestForm('/resume/upload', { method: 'POST', body: fd });
  },
  publish: (id) => request(`/resume/${id}/publish`, { method: 'PUT' }),
  delete: (id) => request(`/resume/${id}`, { method: 'DELETE' }),
  downloadUrl: `${API_BASE}/resume/download`,
  viewUrl: `${API_BASE}/resume/view`,
};

// Contact
export const contactApi = {
  send: (data) => request('/contact', { method: 'POST', body: JSON.stringify(data) }),
  getAll: (status) => request(`/contact${status ? `?status=${status}` : ''}`),
  getStats: () => request('/contact/stats'),
  getById: (id) => request(`/contact/${id}`),
  updateStatus: (id, status) => request(`/contact/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  delete: (id) => request(`/contact/${id}`, { method: 'DELETE' }),
};

// Settings
export const settingsApi = {
  get: () => request('/settings'),
  update: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

// Upload
export const uploadApi = {
  image: (file) => {
    const fd = new FormData(); fd.append('image', file);
    return requestForm('/upload/image', { method: 'POST', body: fd });
  },
  file: (file) => {
    const fd = new FormData(); fd.append('file', file);
    return requestForm('/upload/file', { method: 'POST', body: fd });
  },
  delete: (filename) => request(`/upload/${filename}`, { method: 'DELETE' }),
};
