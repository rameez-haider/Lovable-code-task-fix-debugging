import { create } from 'zustand';
import { supabase } from '@/integrations/supabase/client';

type Lead = {
  name: string;
  email: string;
  industry: string;
  submitted_at: string;
};

type LeadStore = {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  fetchLeads: () => Promise<void>;
  addLead: (lead: Partial<Lead>) => Promise<void>;
  clearError: () => void;
};

export const useLeadStore = create<LeadStore>((set) => ({
  leads: [],
  isLoading: false,
  error: null,

  fetchLeads: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.from('leads').select('*');
      if (error) throw error;
      set({ leads: data || [], isLoading: false });
    } catch (err) {
      console.error('Error fetching leads:', err);
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch leads',
        isLoading: false,
      });
    }
  },

  addLead: async (lead) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.from('leads').insert([lead]).select();
      if (error) throw error;
      set((state) => ({
        leads: [...state.leads, ...(data || [])],
        isLoading: false,
      }));
    } catch (err) {
      console.error('Error adding lead:', err);
      set({
        error: err instanceof Error ? err.message : 'Failed to add lead',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
