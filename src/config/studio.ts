export interface StudioContactConfig {
  brandName: string;
  roleTitle: string;
  tagline: string;
  priceInr: number;
  instagramHandle: string;
  instagramUrl: string;
  whatsappNumber: string;
  businessEmail: string;
  telegramUsername: string;
  businessPhone: string;
}

function cleanEnv(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

const rawInstagram = cleanEnv(import.meta.env.VITE_INSTAGRAM_HANDLE) || 'hellfire-bloxfruit003';
const cleanInstagram = rawInstagram.replace(/^@+/, '');

const rawWhatsapp = cleanEnv(import.meta.env.VITE_WHATSAPP_NUMBER).replace(/[^\d]/g, '');
const rawEmail = cleanEnv(import.meta.env.VITE_BUSINESS_EMAIL) || 'hirokamik4@gmail.com';
const rawTelegram = cleanEnv(import.meta.env.VITE_TELEGRAM_USERNAME).replace(/^@+/, '');
const rawPhone = cleanEnv(import.meta.env.VITE_BUSINESS_PHONE);

export const studioConfig: StudioContactConfig = {
  brandName: 'Frank Bhatiwal',
  roleTitle: 'Independent Website Developer',
  tagline: 'Your Vision. My Code. Your Digital Reality.',
  priceInr: 450,
  instagramHandle: `@${cleanInstagram}`,
  instagramUrl: `https://www.instagram.com/${encodeURIComponent(cleanInstagram)}/`,
  whatsappNumber: rawWhatsapp,
  businessEmail: rawEmail,
  telegramUsername: rawTelegram,
  businessPhone: rawPhone,
};

export function buildWhatsAppUrl(customMessage?: string, overrideNumber?: string): string {
  const defaultMsg =
    'Hi Frank, I visited your studio website and would like to launch my website online (₹450 plan).';
  const text = encodeURIComponent(customMessage || defaultMsg);
  const digits = (overrideNumber ?? studioConfig.whatsappNumber).replace(/[^\d]/g, '');

  if (digits) {
    return `https://wa.me/${digits}?text=${text}`;
  }
  return `https://api.whatsapp.com/send?text=${text}`;
}

export function buildEmailUrl(
  options?: { to?: string; subject?: string; body?: string },
  overrideEmail?: string
): string | null {
  const targetEmail = (options?.to ?? overrideEmail ?? studioConfig.businessEmail).trim();
  if (!targetEmail) return null;
  const subject = encodeURIComponent(
    options?.subject || 'Website Enquiry — ₹450 Custom Website'
  );
  const body = encodeURIComponent(
    options?.body ||
      'Hi Frank,\n\nI would like to build a website with you (₹450 plan). Here are my details:\n- Name:\n- Business / Project:\n- Website Type:\n'
  );
  return `mailto:${targetEmail}?subject=${subject}&body=${body}`;
}

export function buildTelegramUrl(customMessage?: string, overrideUsername?: string): string {
  const username = (overrideUsername ?? studioConfig.telegramUsername).replace(/^@+/, '').trim();
  if (username) {
    return `https://t.me/${encodeURIComponent(username)}`;
  }
  const text = encodeURIComponent(
    customMessage || 'Hi Frank, I would like to enquire about building a website for ₹450.'
  );
  return `https://t.me/share/url?url=${encodeURIComponent(
    typeof window !== 'undefined' ? window.location.origin : 'https://frankbhatiwal.studio'
  )}&text=${text}`;
}

export function buildPhoneHref(overridePhone?: string): string | null {
  const phone = (overridePhone ?? studioConfig.businessPhone).trim();
  if (!phone) return null;
  const sanitized = phone.replace(/[^\d+]/g, '');
  return sanitized ? `tel:${sanitized}` : null;
}
