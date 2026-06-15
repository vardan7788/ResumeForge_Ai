import { create } from 'zustand';
import api from '../utils/api';

export const useAIStore = create((set) => ({
  analysisResult: null,
  loading: false,
  enhancing: false,
  suggestedSkills: [],
  progress: { status: '', percent: 0 },
  error: null,

  setProgress: (status, percent) => {
    set({ progress: { status, percent } });
  },

  analyzeResume: async (dataInput, targetRole, jobDescription, socketId) => {
    set({ loading: true, error: null, progress: { status: 'Preparing upload...', percent: 5 } });
    try {
      let response;
      
      if (dataInput instanceof File) {
        // PDF upload
        const formData = new FormData();
        formData.append('file', dataInput);
        formData.append('targetRole', targetRole);
        formData.append('jobDescription', jobDescription || '');
        formData.append('socketId', socketId || '');

        response = await api.post('/ai/analyze', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        // Paste Text
        response = await api.post('/ai/analyze', {
          text: dataInput,
          targetRole,
          jobDescription: jobDescription || '',
          socketId: socketId || ''
        });
      }

      set({ analysisResult: response.data.analysis, loading: false });
      return response.data;
    } catch (err) {
      set({ 
        error: err.response?.data?.error || 'Failed to complete resume analysis', 
        loading: false, 
        progress: { status: '', percent: 0 } 
      });
      return null;
    }
  },

  enhanceSection: async (sectionType, targetRole, originalContent) => {
    set({ enhancing: true, error: null });
    try {
      const response = await api.post('/ai/enhance', {
        sectionType,
        targetRole,
        originalContent
      });
      set({ enhancing: false });
      return response.data.enhancedContent;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to enhance section', enhancing: false });
      return null;
    }
  },

  suggestSkills: async (targetRole, existingSkills) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/ai/suggest-skills', {
        targetRole,
        existingSkills
      });
      set({ suggestedSkills: response.data.skills, loading: false });
      return response.data.skills;
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to suggest skills', loading: false });
      return [];
    }
  },

  clearAnalysis: () => set({ analysisResult: null, progress: { status: '', percent: 0 }, error: null })
}));
