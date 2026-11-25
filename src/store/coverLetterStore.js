import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const generateId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const initialState = {
  coverLetters: [],
  activeCoverLetterId: null
};

export const useCoverLetterStore = create(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Cover Letter CRUD Operations
      addCoverLetter: (coverLetter) => set((state) => {
        const newCoverLetter = {
          ...coverLetter,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        return {
          coverLetters: [...state.coverLetters, newCoverLetter],
          activeCoverLetterId: newCoverLetter.id
        };
      }),
      
      duplicateCoverLetter: (id) => set((state) => {
        const letterToDuplicate = state.coverLetters.find(cl => cl.id === id);
        if (!letterToDuplicate) return {};
        const newLetter = {
          ...letterToDuplicate,
          bodyParagraphs: Array.isArray(letterToDuplicate.bodyParagraphs)
            ? letterToDuplicate.bodyParagraphs.map(p => ({ ...p }))
            : [],
          id: generateId(),
          company: letterToDuplicate.company ? `${letterToDuplicate.company} (Copy)` : 'Copy',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        return {
          coverLetters: [...state.coverLetters, newLetter],
          activeCoverLetterId: newLetter.id
        };
      }),
      
      updateCoverLetter: (id, updates) => set((state) => ({
        coverLetters: state.coverLetters.map(cl =>
          cl.id === id 
            ? { ...cl, ...updates, updatedAt: new Date().toISOString() }
            : cl
        )
      })),
      
      deleteCoverLetter: (id) => set((state) => {
        const remaining = state.coverLetters.filter(cl => cl.id !== id);
        return {
          coverLetters: remaining,
          activeCoverLetterId: state.activeCoverLetterId === id
            ? (remaining[0]?.id || null)
            : state.activeCoverLetterId
        };
      }),
      
      setActiveCoverLetter: (id) => set({ activeCoverLetterId: id }),
      
      getActiveCoverLetter: () => {
        const state = get();
        return state.coverLetters.find(cl => cl.id === state.activeCoverLetterId) || null;
      },
      
      getCoverLetterById: (id) => {
        const state = get();
        return state.coverLetters.find(cl => cl.id === id) || null;
      },
      
      // Import/Export
      importCoverLetters: (data) => {
        if (!data || !Array.isArray(data.coverLetters)) {
          return false;
        }
        set({
          coverLetters: data.coverLetters,
          activeCoverLetterId: data.activeCoverLetterId || (data.coverLetters[0]?.id || null)
        });
        return true;
      },
      
      exportCoverLetters: () => {
        const state = get();
        return {
          coverLetters: state.coverLetters,
          activeCoverLetterId: state.activeCoverLetterId
        };
      },
      
      // Reset
      resetCoverLetters: () => set(initialState)
    }),
    {
      name: 'cover-letter-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        coverLetters: state.coverLetters,
        activeCoverLetterId: state.activeCoverLetterId
      }),
      // Skip hydration initially, we'll hydrate manually on client
      skipHydration: true,
    }
  )
);

// Rehydrate on client side
if (typeof window !== 'undefined') {
  useCoverLetterStore.persist.rehydrate();
}
