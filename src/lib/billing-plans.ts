export const COMMERCIAL_PLANS = {
  token_25k: {
    amount: 25000,
    tokens: 50,
    plan: null as null | "pro" | "b2b",
    label: "Top-Up Token Hemat (+50 Kuota AI)",
  },
  pro_149k: {
    amount: 149000,
    tokens: 300,
    plan: "pro" as const,
    label: "Langganan SADEWO Pro UMKM (30 Hari)",
  },
  b2b_499k: {
    amount: 499000,
    tokens: 1500,
    plan: "b2b" as const,
    label: "Lisensi SADEWO Bisnis & Multi-Cabang (30 Hari)",
  },
};

export type CommercialPlanCode = keyof typeof COMMERCIAL_PLANS;
