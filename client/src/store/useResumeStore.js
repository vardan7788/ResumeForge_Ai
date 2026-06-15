import { create } from 'zustand';
import api from '../utils/api';

export const useResumeStore = create((set, get) => ({
  resumes: [],
  activeResume: null,
  currentStep: 1,
  loading: false,
  saving: false,
  error: null,

  fetchResumes: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/resumes');
      set({ resumes: response.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to load resumes', loading: false });
    }
  },

  fetchResumeById: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/resumes/${id}`);
      set({ activeResume: response.data, loading: false });
      return response.data;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to load resume details', loading: false });
      return null;
    }
  },

  createResume: async (title, targetRole) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/resumes', { title, targetRole });
      const newResume = response.data;
      set((state) => ({
        resumes: [newResume, ...state.resumes],
        activeResume: newResume,
        currentStep: 1,
        loading: false
      }));
      return newResume;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to create resume', loading: false });
      return null;
    }
  },

  updateActiveResumeFields: (fields) => {
    set((state) => {
      if (!state.activeResume) return {};
      return {
        activeResume: {
          ...state.activeResume,
          ...fields
        }
      };
    });
  },

  saveResume: async () => {
    const { activeResume } = get();
    if (!activeResume) return;

    set({ saving: true });
    try {
      const response = await api.patch(`/resumes/${activeResume._id}`, activeResume);
      const updatedResume = response.data;
      
      // Update list of resumes with latest info
      set((state) => ({
        activeResume: updatedResume,
        resumes: state.resumes.map((r) => r._id === updatedResume._id ? updatedResume : r),
        saving: false
      }));
    } catch (err) {
      console.error('[ResumeStore] Auto-save failed:', err);
      set({ saving: false });
    }
  },

  deleteResume: async (id) => {
    set({ error: null });
    try {
      await api.delete(`/resumes/${id}`);
      set((state) => ({
        resumes: state.resumes.filter((r) => r._id !== id),
        activeResume: state.activeResume?._id === id ? null : state.activeResume
      }));
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to delete resume' });
      return false;
    }
  },

  duplicateResume: async (id) => {
    set({ error: null });
    try {
      const response = await api.post(`/resumes/${id}/duplicate`);
      const duplicated = response.data;
      set((state) => ({
        resumes: [duplicated, ...state.resumes]
      }));
      return duplicated;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to duplicate resume' });
      return null;
    }
  },

  setCurrentStep: (step) => set({ currentStep: step }),
  setActiveResume: (resume) => set({ activeResume: resume, currentStep: 1 }),
  clearError: () => set({ error: null })
}));
