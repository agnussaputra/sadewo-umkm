export interface UmkmTheme {
  key: string;
  label: string;
  tagline: string;
  heroImage: string;
  accentBg: string;
  accentBadge: string;
  receiptExample: string;
  productImages: string[];
}

export const UMKM_SHOWCASE_LIST: UmkmTheme[] = [
  {
    key: "warung",
    label: "Warung & Sembako",
    tagline: "Foto nota belanja minyak, beras, gula di agen — stok warung langsung nambah otomatis.",
    heroImage: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-slate-950/90 via-emerald-950/80 to-slate-900/75",
    accentBadge: "bg-emerald-500/20 text-emerald-200 border-emerald-400/30",
    receiptExample: "Contoh: Foto nota beli minyak goreng, gula pasir, telur, & mie instan di warung/agen",
    productImages: [
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    key: "kopi",
    label: "Kopi & Minuman",
    tagline: "Bikin poster kopi kekinian ala Nano Banana & pantau stok biji kopi, susu, dan cup.",
    heroImage: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-stone-950/90 via-amber-950/75 to-slate-950/80",
    accentBadge: "bg-amber-500/20 text-amber-200 border-amber-400/30",
    receiptExample: "Contoh: Foto nota beli biji kopi, susu UHT, gula aren, & cup gelas",
    productImages: [
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    key: "kuliner",
    label: "Kuliner & Warung Makan",
    tagline: "Foto struk belanja bahan dapur & buat poster menu harian yang menggugah selera.",
    heroImage: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-slate-950/90 via-orange-950/75 to-slate-900/80",
    accentBadge: "bg-orange-500/20 text-orange-200 border-orange-400/30",
    receiptExample: "Contoh: Foto nota beli ayam, cabai, minyak goreng, & bumbu dapur di pasar",
    productImages: [
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    key: "fashion",
    label: "Fashion & Busana",
    tagline: "Tampilan toko online kelas butik, poster katalog AI, dan update stok kulakan otomatis.",
    heroImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-zinc-950/90 via-slate-900/80 to-zinc-950/85",
    accentBadge: "bg-amber-400/20 text-amber-200 border-amber-300/30",
    receiptExample: "Contoh: Foto nota kulakan kaos, kemeja, hijab, atau celana dari supplier",
    productImages: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    key: "bakery",
    label: "Bakery & Kue",
    tagline: "Ubah foto kue dari HP jadi poster promo estetik dan pantau stok tepung & mentega.",
    heroImage: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-stone-950/90 via-amber-950/75 to-stone-900/80",
    accentBadge: "bg-amber-500/20 text-amber-200 border-amber-400/30",
    receiptExample: "Contoh: Foto nota beli tepung terigu, mentega, cokelat, & kotak kue",
    productImages: [
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    key: "jasa",
    label: "Jasa, Salon & Barbershop",
    tagline: "Promosikan paket layanan lewat poster AI dan ingatkan pelanggan lama via WhatsApp.",
    heroImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1400&q=80",
    accentBg: "from-slate-950/90 via-teal-950/80 to-slate-900/80",
    accentBadge: "bg-teal-500/20 text-teal-200 border-teal-400/30",
    receiptExample: "Contoh: Foto nota beli sampo, pomade, deterjen laundry, atau perlengkapan jasa",
    productImages: [
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=800&q=80",
    ],
  },
];

export function getUmkmTheme(category?: string | null): UmkmTheme {
  const c = (category || "").toLowerCase();
  if (c.includes("warung") || c.includes("sembako") || c.includes("kelontong") || c.includes("ritel") || c.includes("grosir")) {
    return UMKM_SHOWCASE_LIST[0];
  }
  if (c.includes("kopi") || c.includes("cafe") || c.includes("kafe") || c.includes("minum") || c.includes("coffee")) {
    return UMKM_SHOWCASE_LIST[1];
  }
  if (c.includes("fashion") || c.includes("fesyen") || c.includes("baju") || c.includes("busana") || c.includes("butik") || c.includes("pakaian")) {
    return UMKM_SHOWCASE_LIST[3];
  }
  if (c.includes("bakery") || c.includes("kue") || c.includes("roti") || c.includes("cake") || c.includes("pastry")) {
    return UMKM_SHOWCASE_LIST[4];
  }
  if (c.includes("jasa") || c.includes("salon") || c.includes("barber") || c.includes("laundry") || c.includes("cantik") || c.includes("skincare")) {
    return UMKM_SHOWCASE_LIST[5];
  }
  if (c.includes("kuliner") || c.includes("makan") || c.includes("f&b") || c.includes("resto") || c.includes("nasi")) {
    return UMKM_SHOWCASE_LIST[2];
  }
  return UMKM_SHOWCASE_LIST[1];
}

const KEYWORD_VISUALS: [RegExp, string][] = [
  [/kopi|latte|espresso|americano|cappuccino|aren|mocha/i, "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80"],
  [/matcha|teh|tea|thai/i, "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80"],
  [/croissant|roti|bread|pastry/i, "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80"],
  [/kue|cake|brownies|donut|bolu/i, "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80"],
  [/minyak|oil/i, "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80"],
  [/beras|rice|nasi/i, "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80"],
  [/telur|egg/i, "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80"],
  [/ayam|sate|bakar|goreng|mie/i, "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"],
  [/kaos|kemeja|jaket|hoodie|baju|celana|hijab/i, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"],
  [/sepatu|sandal|sneaker/i, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"],
];

export function getProductVisual(productName: string, storeCategory?: string | null, index = 0): string {
  for (const [regex, url] of KEYWORD_VISUALS) {
    if (regex.test(productName)) return url;
  }
  const theme = getUmkmTheme(storeCategory);
  return theme.productImages[index % theme.productImages.length];
}
