"use client";

import { create } from "zustand";

export interface StoreSummary {
  id: string;
  name: string;
  slug?: string;
  whatsapp_number?: string;
  category: string;
  subscription_plan: "free" | "pro" | "b2b";
  ai_token_balance: number;
  monthly_ai_quota: number;
  wa_auto_reply_enabled: boolean;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  isOwnerAdmin?: boolean;
}

interface SadewoState {
  user: UserSummary | null;
  store: StoreSummary | null;
  setSessionData: (user: UserSummary | null, store: StoreSummary | null) => void;
  updateTokenBalance: (newBalance: number, newPlan?: "free" | "pro" | "b2b") => void;
}

export const useSadewoStore = create<SadewoState>((set) => ({
  user: null,
  store: null,
  setSessionData: (user, store) => set({ user, store }),
  updateTokenBalance: (newBalance, newPlan) =>
    set((state) => ({
      store: state.store
        ? {
            ...state.store,
            ai_token_balance: newBalance,
            subscription_plan: newPlan || state.store.subscription_plan,
          }
        : null,
    })),
}));
