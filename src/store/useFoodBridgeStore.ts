import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { users, donations, claims } from '@/data/mockDb';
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

  addDonation: (donation: Omit<Donation, 'id' | 'createdAt' | 'status'>) => void;
  claimDonation: (donationId: string, ngoId: string) => Promise<void>;
  markInTransit: (donationId: string) => void;
  markDelivered: (donationId: string) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useFoodBridgeStore = create<FoodBridgeState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      donations: donations,
      claims: claims,
      users: users,
      toasts: [],
      _hasHydrated: false,

      setCurrentUser: (user: User) => {
        set({ currentUser: user });
      },

      logout: () => {
        set({ currentUser: null });
      },

      addDonation: (donation) => {
        const newDonation: Donation = {
          ...donation,
          id: `don-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: 'AVAILABLE',
        };
        set((state) => ({
          donations: [newDonation, ...state.donations],
        }));
      },

      claimDonation: async (donationId: string, ngoId: string) => {
        set((state) => ({
          donations: state.donations.map((d) =>
            d.id === donationId ? { ...d, status: 'CLAIMING' as DonationStatus } : d
          ),
        }));

        await new Promise((r) => setTimeout(r, 800));

        const state = get();
        const donation = state.donations.find((d) => d.id === donationId);

        if (!donation || donation.status !== 'AVAILABLE') {
          set((state) => ({
            donations: state.donations.map((d) =>
              d.id === donationId ? { ...d, status: 'AVAILABLE' as DonationStatus } : d
            ),
          }));
          get().addToast({
            type: 'error',
            title: 'Ops!',
            message: 'Esta doação acabou de ser reivindicada por outra ONG.',
          });
          return;
        }

        const ngo = state.users.find((u) => u.id === ngoId);
        const now = new Date().toISOString();

        const newClaim: Claim = {
          id: `claim-${Date.now()}`,
          donationId,
          ngoId,
          donorId: donation.donorId,
          claimedAt: now,
          weightKg: donation.weightKg,
          status: 'CLAIMED',
        };

        set((state) => ({
          donations: state.donations.map((d) =>
            d.id === donationId
              ? { ...d, status: 'CLAIMED' as DonationStatus, claimedByNgoId: ngoId, claimedAt: now }
              : d
          ),
          claims: [...state.claims, newClaim],
        }));

        get().addToast({
          type: 'success',
          title: 'Doação reivindicada!',
          message: `${ngo?.name || 'ONG'} reservou ${donation.weightKg}kg de ${donation.title}.`,
        });
      },

      markInTransit: (donationId: string) => {
        const now = new Date().toISOString();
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
      },

      markDelivered: (donationId: string) => {
        const now = new Date().toISOString();
        set((state) => ({
          donations: state.donations.map((d) =>
            d.id === donationId ? { ...d, status: 'DELIVERED' as DonationStatus, deliveredAt: now } : d
          ),
          claims: state.claims.map((c) =>
            c.donationId === donationId
              ? { ...c, status: 'DELIVERED' as DonationStatus, deliveredAt: now }
              : c
          ),
        }));

        const donation = state.donations.find((d) => d.id === donationId);
        if (donation) {
          get().addToast({
            type: 'success',
            title: 'Entrega confirmada!',
            message: `${donation.weightKg}kg de ${donation.title} foram entregues com sucesso. Impacto: ${(donation.weightKg * 2.5).toFixed(0)}kg CO₂ evitados, ~${donation.weightKg * 2} porções.`,
          });
        }
      },

      addToast: (toast) => {
        const newToast: Toast = {
          ...toast,
          id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          duration: toast.duration || 4000,
        };
        set((state) => ({ toasts: [...state.toasts, newToast] }));
      },

      removeToast: (id: string) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },
    }),
    {
      name: 'foodbridge-state',
      partialize: (state) => ({
        currentUser: state.currentUser,
        claims: state.claims,
        donations: state.donations,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._hasHydrated = true;
        }
      },
    }
  )
);
