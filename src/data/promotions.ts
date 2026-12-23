export interface PromoDefinition {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number; // percent (0-100) or fixed AZN
  minSubtotal: number;
}

export const STORE_PROMO_CODES: PromoDefinition[] = [
  {
    code: 'YASIL10',
    title: 'Dalğavari Yaşıl · 10% endirim',
    description: 'Bütün kitablara minimum məbləğ olmadan 10% əlavə endirim.',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
  },
  {
    code: 'KITAB15',
    title: 'Oxucu kampaniyası · 15% endirim',
    description: '40 ₼ və üzəri sifarişlərdə 15% endirim.',
    type: 'percent',
    value: 15,
    minSubtotal: 40,
  },
  {
    code: 'OXUCU5',
    title: 'Sabit 5 ₼ endirim',
    description: '25 ₼ və üzəri sifarişlərdə dərhal 5 ₼ güzəşt.',
    type: 'fixed',
    value: 5,
    minSubtotal: 25,
  },
  {
    code: 'PULSUZ',
    title: 'Ödənişsiz çatdırılma',
    description: 'Sifariş məbləğindən asılı olmayaraq kuryer haqqı 0 ₼.',
    type: 'free_shipping',
    value: 0,
    minSubtotal: 0,
  },
];

export type GiftCardTheme = 'emerald' | 'midnight' | 'forest';

export interface StoredGiftCard {
  code: string;
  amount: number;
  remainingBalance: number;
  recipientName: string;
  senderName: string;
  message: string;
  theme: GiftCardTheme;
  createdAt: string;
}

export const GIFT_CARD_STORAGE_KEY = 'kitablar_gift_cards_v1';

const DEFAULT_DEMO_CARDS: StoredGiftCard[] = [
  {
    code: 'HEDIYYE-25-2026',
    amount: 25,
    remainingBalance: 25,
    recipientName: 'Əziz oxucu',
    senderName: 'Kitablar Aləmi',
    message: 'Hər səhifədə yeni kəşflər arzulayırıq.',
    theme: 'emerald',
    createdAt: '2026-12-01T10:00:00Z',
  },
];

export function readStoredGiftCards(): StoredGiftCard[] {
  try {
    const raw = localStorage.getItem(GIFT_CARD_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(GIFT_CARD_STORAGE_KEY, JSON.stringify(DEFAULT_DEMO_CARDS));
      return DEFAULT_DEMO_CARDS;
    }
    const parsed = JSON.parse(raw) as StoredGiftCard[];
    return Array.isArray(parsed) ? parsed : DEFAULT_DEMO_CARDS;
  } catch {
    return DEFAULT_DEMO_CARDS;
  }
}

export function writeStoredGiftCards(cards: StoredGiftCard[]) {
  try {
    localStorage.setItem(GIFT_CARD_STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // ignore storage quota errors
  }
}

export function createGiftCard(input: {
  amount: number;
  recipientName: string;
  senderName: string;
  message: string;
  theme: GiftCardTheme;
}): StoredGiftCard {
  const safeAmount = Math.max(10, Math.min(500, Math.round(input.amount)));
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const code = `HEDIYYE-${safeAmount}-${randomSuffix}`;
  const card: StoredGiftCard = {
    code,
    amount: safeAmount,
    remainingBalance: safeAmount,
    recipientName: input.recipientName.trim() || 'Dəyərli oxucu',
    senderName: input.senderName.trim() || 'Kitabsevər',
    message: input.message.trim() || 'Xoş mütaliələr və gözəl hekayələr arzulayıram!',
    theme: input.theme,
    createdAt: new Date().toISOString(),
  };

  const existing = readStoredGiftCards();
  writeStoredGiftCards([card, ...existing]);
  return card;
}

export function consumeGiftCardBalance(code: string, usedAmount: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized || usedAmount <= 0) return;
  const cards = readStoredGiftCards();
  const next = cards.map((card) => {
    if (card.code.toUpperCase() !== normalized) return card;
    const remaining = Math.max(0, Number((card.remainingBalance - usedAmount).toFixed(2)));
    return { ...card, remainingBalance: remaining };
  });
  writeStoredGiftCards(next);
}

export interface PromoEvaluation {
  valid: boolean;
  code: string;
  kind: 'promo' | 'gift_card' | 'none';
  label: string;
  discountAmount: number;
  freeShipping: boolean;
  errorMessage?: string;
}

export function evaluatePromoOrGiftCode(
  rawCode: string,
  subtotalAfterBundle: number,
  baseShippingFee: number
): PromoEvaluation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      kind: 'none',
      label: '',
      discountAmount: 0,
      freeShipping: false,
    };
  }

  // 1. Check store promo codes
  const promo = STORE_PROMO_CODES.find((p) => p.code === code);
  if (promo) {
    if (subtotalAfterBundle < promo.minSubtotal) {
      return {
        valid: false,
        code,
        kind: 'promo',
        label: promo.title,
        discountAmount: 0,
        freeShipping: false,
        errorMessage: `${code} kodu üçün minimum sifariş məbləği ${promo.minSubtotal} ₼ olmalıdır.`,
      };
    }

    if (promo.type === 'percent') {
      const discount = Number(((subtotalAfterBundle * promo.value) / 100).toFixed(2));
      return {
        valid: true,
        code,
        kind: 'promo',
        label: `${promo.code} (-${promo.value}%)`,
        discountAmount: discount,
        freeShipping: false,
      };
    }

    if (promo.type === 'fixed') {
      const discount = Number(Math.min(subtotalAfterBundle, promo.value).toFixed(2));
      return {
        valid: true,
        code,
        kind: 'promo',
        label: `${promo.code} (-${promo.value} ₼)`,
        discountAmount: discount,
        freeShipping: false,
      };
    }

    return {
      valid: true,
      code,
      kind: 'promo',
      label: `${promo.code} (Pulsuz çatdırılma)`,
      discountAmount: 0,
      freeShipping: baseShippingFee > 0 || true,
    };
  }

  // 2. Check gift certificates
  const giftCards = readStoredGiftCards();
  const matchedCard = giftCards.find((g) => g.code.toUpperCase() === code);
  if (matchedCard) {
    if (matchedCard.remainingBalance <= 0) {
      return {
        valid: false,
        code,
        kind: 'gift_card',
        label: 'Hədiyyə sertifikatı',
        discountAmount: 0,
        freeShipping: false,
        errorMessage: 'Bu hədiyyə sertifikatının balansı artıq tam istifadə olunub.',
      };
    }
    const maxApplicable = Number((subtotalAfterBundle + baseShippingFee).toFixed(2));
    const applied = Number(Math.min(matchedCard.remainingBalance, maxApplicable).toFixed(2));
    return {
      valid: true,
      code: matchedCard.code,
      kind: 'gift_card',
      label: `Hədiyyə sertifikatı (${matchedCard.remainingBalance.toFixed(2)} ₼ balans)`,
      discountAmount: applied,
      freeShipping: false,
    };
  }

  return {
    valid: false,
    code,
    kind: 'none',
    label: '',
    discountAmount: 0,
    freeShipping: false,
    errorMessage: 'Daxil edilən promokod və ya hədiyyə sertifikatı tapılmadı.',
  };
}
