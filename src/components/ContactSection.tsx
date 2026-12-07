import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildEmailUrl,
  buildPhoneHref,
  buildTelegramUrl,
  buildWhatsAppUrl,
  type StudioContactConfig,
} from '../config/studio';
import CallQrCard from './CallQrCard';
import { Section3DStage, Text3DReveal } from './motion/Motion3D';

interface ContactSectionProps {
  reducedMotion: boolean;
  contactConfig: StudioContactConfig;
  onOpenForm: () => void;
}

export default function ContactSection({
  reducedMotion,
  contactConfig,
  onOpenForm,
}: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const whatsappHref = buildWhatsAppUrl(undefined, contactConfig.whatsappNumber);
  const emailHref = buildEmailUrl(undefined, contactConfig.businessEmail);
  const telegramHref = buildTelegramUrl(undefined, contactConfig.telegramUsername);
  const callablePhone = contactConfig.businessPhone || contactConfig.whatsappNumber;
  const phoneHref = buildPhoneHref(callablePhone);

  const handleCopyEmail = () => {
    if (!contactConfig.businessEmail || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    navigator.clipboard.writeText(contactConfig.businessEmail).then(() => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  return (
    <section id="contact" className="relative bg-[#0B0C10] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Text3DReveal reducedMotion={reducedMotion} className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
            Direct Channels
          </p>
          <h2
            className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Have an Idea? Let&apos;s Build It.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#8C919E]">
            Reach out directly via WhatsApp, Email, Instagram, Telegram, or Phone—or submit the
            project brief above so we can reply to your inbox.
          </p>
        </Text3DReveal>

        {/* Continuous 5-Column Architectural Directory */}
        <Section3DStage reducedMotion={reducedMotion} className="mt-14">
          <div className="grid grid-cols-1 border border-white/12 bg-[#050507] sm:grid-cols-2 lg:grid-cols-5">
          {/* WhatsApp */}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between border-b border-white/12 p-6 sm:border-r lg:border-b-0 transition-colors hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                <span>01</span>
                <MessageCircle className="h-4 w-4 text-[#FF5A1F]" />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">WhatsApp</h3>
              <p className="mt-2 text-sm text-[#8C919E]">Direct chat for fast project enquiries.</p>
            </div>
            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
              <span className="truncate font-mono-num">
                {contactConfig.whatsappNumber
                  ? `+${contactConfig.whatsappNumber}`
                  : 'Chat on WhatsApp'}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </div>
          </a>

          {/* Email */}
          {emailHref ? (
            <div className="group flex flex-col justify-between border-b border-white/12 p-6 lg:border-b-0 lg:border-r transition-colors hover:bg-white/[0.025]">
              <div>
                <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                  <span>02</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/12 text-[#8C919E] hover:border-[#FF5A1F] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#FF5A1F]" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <Mail className="h-4 w-4 text-[#FF5A1F]" />
                  </div>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Email</h3>
                <p className="mt-2 text-sm text-[#8C919E] break-all">
                  {contactConfig.businessEmail}
                </p>
              </div>
              <a
                href={emailHref}
                className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] hover:text-[#FF5A1F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
              >
                <span>Send Email</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenForm}
              className="group flex w-full flex-col justify-between border-b border-white/12 p-6 text-left lg:border-b-0 lg:border-r transition-colors hover:bg-white/[0.025] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                  <span>02</span>
                  <Mail className="h-4 w-4 text-[#FF5A1F]" />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Email</h3>
                <p className="mt-2 text-sm text-[#8C919E]">
                  Leave your email in the brief form so we can write to you.
                </p>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
                <span>Submit Email</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </button>
          )}

          {/* Instagram */}
          <a
            href={contactConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between border-b border-white/12 p-6 sm:border-r lg:border-b-0 transition-colors hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                <span>03</span>
                <Instagram className="h-4 w-4 text-[#FF5A1F]" />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Instagram</h3>
              <p className="mt-2 text-sm text-[#8C919E] break-all">
                {contactConfig.instagramHandle}
              </p>
            </div>
            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
              <span>Open Profile</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </div>
          </a>

          {/* Telegram */}
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between border-b border-white/12 p-6 sm:border-b-0 lg:border-r transition-colors hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                <span>04</span>
                <Send className="h-4 w-4 text-[#FF5A1F]" />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Telegram</h3>
              <p className="mt-2 text-sm text-[#8C919E]">
                {contactConfig.telegramUsername
                  ? `@${contactConfig.telegramUsername}`
                  : 'Send an enquiry via Telegram.'}
              </p>
            </div>
            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
              <span>Message on Telegram</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </div>
          </a>

          {/* Phone */}
          {phoneHref ? (
            <a
              href={phoneHref}
              className="group flex flex-col justify-between p-6 transition-colors hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                  <span>05</span>
                  <Phone className="h-4 w-4 text-[#FF5A1F]" />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Phone</h3>
                <p className="mt-2 font-mono-num text-sm text-[#8C919E]">
                  {callablePhone}
                </p>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
                <span>Call Directly</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </div>
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenForm}
              className="group flex w-full flex-col justify-between p-6 text-left transition-colors hover:bg-white/[0.025] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono-num text-[#8C919E]">
                  <span>05</span>
                  <Phone className="h-4 w-4 text-[#FF5A1F]" />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-[#F4F1EA]">Phone</h3>
                <p className="mt-2 text-sm text-[#8C919E]">
                  Request a callback through the project brief form.
                </p>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-[#F4F1EA] group-hover:text-[#FF5A1F] transition-colors">
                <span>Request Callback</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </div>
            </button>
          )}
          </div>

          <CallQrCard
            phoneDisplay={callablePhone}
            telHref={phoneHref}
            reducedMotion={reducedMotion}
            onFallbackAction={onOpenForm}
          />
        </Section3DStage>
      </div>
    </section>
  );
}
