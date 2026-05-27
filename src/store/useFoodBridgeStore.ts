import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { restFetch } from '@/lib/graphql';
import type { User, Donation, Claim, Toast, DonationStatus } from '@/data/mockDb';

interface FoodBridgeState {
  currentUser: User | null;
  setCurrentUser: (user: User) => void;
  logout: () => void;

  donations: Donation[];
  claims: Claim[];
  users: User[];
  toasts: Toast[];

  _hasHydrated: boolean;

  setDonations: (donations: Donation[]) => void;
  setClaims: (claims: Claim[]) => void;
  setUsers: (users: User[]) => void;

  addDonation: (donation: Omit<Donation, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  claimDonation: (donationId: string, ngoId: string) => Promise<void>;
  markInTransit: (donationId: string) => Promise<void>;
  markDelivered: (donationId: string) => Promise<void>;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useFoodBridgeStore = create<FoodBridgeState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      donations: [],
      claims: [],
      users: [],
      toasts: [],
      _hasHydrated: false,

      setCurrentUser: (user: User) => set({ currentUser: user }),
      logout: () => set({ currentUser: null }),

      setDonations: (donations) => set({ donations }),
      setClaims: (claims) => set({ claims }),
      setUsers: (users) => set({ users }),

      addDonation: async (donation) => {
        try {
          const saved = await restFetch<Donation>('/api/v1/donations', {
            method: 'POST',
            body: JSON.stringify(donation),
          });
          set((state) => ({ donations: [saved, ...state.donations] }));
        } catch (error: any) {
          get().addToast({ type: 'error', title: 'Erro ao criar doação', message: error.message });
          throw error;
        }
      },

      claimDonation: async (donationId: string, ngoId: string) => {
        // Optimistic: show claiming state while request is in flight
        set((state) => ({
          donations: state.donations.map((d) =>
            d.id === donationId ? { ...d, status: 'CLAIMING' as DonationStatus } : d
          ),
        }));

        try {
          const claim = await restFetch<Claim>(`/api/v1/donations/${donationId}/claim`, {
            method: 'POST',
          });

          const state = get();
          const donation = state.donations.find((d) => d.id === donationId);
          const ngo = state.users.find((u) => u.id === ngoId);
          const now = new Date().toISOString();

          set((state) => ({
            donations: state.donations.map((d) =>
              d.id === donationId
                ? { ...d, status: 'CLAIMED' as DonationStatus, claimedByNgoId: ngoId, claimedAt: now }
                : d
            ),
            claims: [...state.claims, claim],
          }));

          get().addToast({
            type: 'success',
            title: 'Doação reivindicada!',
            message: `${ngo?.name ?? 'ONG'} reservou ${donation?.weightKg}kg de ${donation?.title}.`,
          });
        } catch (error: any) {
          set((state) => ({
            donations: state.donations.map((d) =>
              d.id === donationId ? { ...d, status: 'AVAILABLE' as DonationStatus } : d
            ),
          }));
          get().addToast({
            type: 'error',
            title: 'Ops!',
            message: error.message ?? 'Esta doação não está mais disponível.',
          });
        }
      },

      markInTransit: async (donationId: string) => {
        try {
          const claim = await restFetch<Claim>(`/api/v1/donations/${donationId}/in-transit`, {
            method: 'PUT',
          });
          const now = claim.confirmedAt ?? new Date().toISOString();
          set((state) => ({
            donations: state.donations.map((d) =>
              d.id === donationId ? { ...d, status: 'IN_TRANSIT' as DonationStatus } : d
            ),
            claims: state.claims.map((c) =>
              c.donationId === donationId
                ? { ...c, status: 'IN_TRANSIT' as DonationStatus, confirmedAt: now }
                : c
            ),
          }));
        } catch (error: any) {
          get().addToast({ type: 'error', title: 'Erro', message: error.message });
        }
      },

      markDelivered: async (donationId: string) => {
        try {
          const state = get();
          const donation = state.donations.find((d) => d.id === donationId);
          const claim = await restFetch<Claim>(`/api/v1/donations/${donationId}/delivered`, {
            method: 'PUT',
          });
          const now = claim.deliveredAt ?? new Date().toISOString();
          set((s) => ({
            donations: s.donations.map((d) =>
              d.id === donationId ? { ...d, status: 'DELIVERED' as DonationStatus, deliveredAt: now } : d
            ),
            claims: s.claims.map((c) =>
              c.donationId === donationId
                ? { ...c, status: 'DELIVERED' as DonationStatus, deliveredAt: now }
                : c
            ),
          }));
          if (donation) {
            get().addToast({
              type: 'success',
              title: 'Entrega confirmada!',
              message: `${donation.weightKg}kg de ${donation.title} foram entregues. Impacto: ${(donation.weightKg * 2.5).toFixed(0)}kg CO₂ evitados, ~${donation.weightKg * 2} porções.`,
            });
          }
        } catch (error: any) {
          get().addToast({ type: 'error', title: 'Erro', message: error.message });
        }
      },

      addToast: (toast) => {
        const newToast: Toast = {
          ...toast,
          id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          duration: toast.duration ?? 4000,
        };
        set((state) => ({ toasts: [...state.toasts, newToast] }));
      },

      removeToast: (id: string) => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
      },
    }),
    {
      name: 'foodbridge-state',
      // Only persist the session — data is always loaded fresh from GraphQL
      partialize: (state) => ({ currentUser: state.currentUser }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    }
  )
);
