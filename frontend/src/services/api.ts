import { AuthUser, ExperimentMetadata, StudentPracticeProject } from '../types';

async function parseJsonSafe(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: text || 'Invalid server response' };
  }
}

export const apiClient = {
  // Authentication
  async getCurrentUser(): Promise<{ authenticated: boolean; user: AuthUser | null }> {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) return { authenticated: false, user: null };
      return parseJsonSafe(res);
    } catch {
      // Backend may be restarting/unreachable; treat as signed-out instead of breaking startup.
      return { authenticated: false, user: null };
    }
  },

  async login(username: string, password: string): Promise<{ authenticated: boolean; user: AuthUser }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }
    return data;
  },

  async logout(): Promise<void> {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  },

  // Published Experiments (Student-facing)
  async getPublishedExperiments(): Promise<ExperimentMetadata[]> {
    const res = await fetch('/api/experiments', { credentials: 'include' });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to load experiments');
    return data;
  },

  async getExperiment(id: string): Promise<ExperimentMetadata> {
    const res = await fetch(`/api/experiments/${encodeURIComponent(id)}`, { credentials: 'include' });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to load experiment');
    return data;
  },

  // Student Practice Projects
  async getStudentProjects(): Promise<StudentPracticeProject[]> {
    const res = await fetch('/api/student/projects', { credentials: 'include' });
    if (!res.ok) return [];
    return parseJsonSafe(res);
  },

  async saveStudentProject(experimentId: string, projectUrl: string): Promise<StudentPracticeProject> {
    const res = await fetch(`/api/student/projects/${encodeURIComponent(experimentId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ projectUrl }),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to save student project URL');
    return data;
  },

  async deleteStudentProject(experimentId: string): Promise<void> {
    await fetch(`/api/student/projects/${encodeURIComponent(experimentId)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
  },

  // Protected Staff Endpoints
  async getStaffExperiments(searchQuery = ''): Promise<ExperimentMetadata[]> {
    const qs = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
    const res = await fetch(`/api/staff/experiments${qs}`, { credentials: 'include' });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to load staff experiments');
    return data;
  },

  async createExperiment(formData: FormData): Promise<ExperimentMetadata> {
    const res = await fetch('/api/staff/experiments', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to create experiment');
    return data;
  },

  async updateExperiment(id: string, formData: FormData): Promise<ExperimentMetadata> {
    const res = await fetch(`/api/staff/experiments/${encodeURIComponent(id)}`, {
      method: 'PUT',
      credentials: 'include',
      body: formData,
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update experiment');
    return data;
  },

  async updateExperimentStatus(id: string, status: 'draft' | 'published'): Promise<ExperimentMetadata> {
    const res = await fetch(`/api/staff/experiments/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update status');
    return data;
  },

  async deleteExperiment(id: string): Promise<void> {
    const res = await fetch(`/api/staff/experiments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Failed to delete experiment');
  },
};
