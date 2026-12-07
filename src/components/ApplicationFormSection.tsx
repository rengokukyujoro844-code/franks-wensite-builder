import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  RotateCcw,
} from 'lucide-react';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  type StudioContactConfig,
} from '../config/studio';
import type { WebsiteCategory } from '../data/studioData';
import { Section3DStage, Text3DReveal } from './motion/Motion3D';

interface ApplicationFormSectionProps {
  reducedMotion: boolean;
  preselectedCategory: WebsiteCategory | null;
  categorySelectionTrigger: number;
  contactConfig: StudioContactConfig;
}

const WEBSITE_TYPES: WebsiteCategory[] = [
  'Business',
  'Portfolio',
  'Restaurant',
  'Coaching institute',
  'Personal',
  'Other',
];

const CONTACT_METHODS = ['WhatsApp', 'Email', 'Instagram', 'Telegram'] as const;
type ContactMethod = (typeof CONTACT_METHODS)[number];

const REQUIREMENT_SUGGESTIONS = [
  'Modern hero section with clear call-to-action',
  'Services or menu showcase with clean layout',
  'Mobile-friendly contact section with WhatsApp & Email',
  'Architectural dark aesthetic with 3D motion',
];

const STEP_LABELS = [
  'Client Name',
  'Project Identity',
  'Website Type',
  'Project Scope',
  'Contact Details',
  'Inspiration & Review',
];

const TOTAL_STEPS = 6;

interface FormValues {
  customerName: string;
  projectName: string;
  websiteType: WebsiteCategory;
  requirements: string;
  contactMethod: ContactMethod;
  customerEmail: string;
  contactHandle: string;
  referenceUrl: string;
}

type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'saved'; referenceId: string; emailNotified: boolean }
  | { status: 'error'; message: string };

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export default function ApplicationFormSection({
  reducedMotion,
  preselectedCategory,
  categorySelectionTrigger,
  contactConfig,
}: ApplicationFormSectionProps) {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<FormValues>({
    customerName: '',
    projectName: '',
    websiteType: 'Business',
    requirements: '',
    contactMethod: 'WhatsApp',
    customerEmail: '',
    contactHandle: '',
    referenceUrl: '',
  });
  const [stepError, setStepError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<SubmissionState>({ status: 'idle' });

  useEffect(() => {
    if (preselectedCategory) {
      setValues((prev) => ({ ...prev, websiteType: preselectedCategory }));
      setSubmission({ status: 'idle' });
    }
  }, [preselectedCategory, categorySelectionTrigger]);

  const validateStep = (targetStep: number): string | null => {
    switch (targetStep) {
      case 1:
        if (values.customerName.trim().length < 2) {
          return 'Please enter your name (at least 2 characters).';
        }
        return null;
      case 2:
        if (values.projectName.trim().length < 2) {
          return 'Please enter your business or project name.';
        }
        return null;
      case 3:
        if (!WEBSITE_TYPES.includes(values.websiteType)) {
          return 'Please select the type of website you want.';
        }
        return null;
      case 4:
        if (values.requirements.trim().length < 10) {
          return 'Please share a short description of your requirements (at least 10 characters).';
        }
        return null;
      case 5:
        if (!CONTACT_METHODS.includes(values.contactMethod)) {
          return 'Please select a preferred contact method.';
        }
        if (!isValidEmail(values.customerEmail)) {
          return 'Please enter a valid email address so we can reach you.';
        }
        if (values.contactHandle.trim().length < 2) {
          return 'Please enter your WhatsApp number or social handle so we can reach you quickly.';
        }
        return null;
      case 6: {
        const ref = values.referenceUrl.trim();
        if (ref && /^(javascript|data|vbscript):/i.test(ref)) {
          return 'Please enter plain text notes or a valid https:// website link.';
        }
        return null;
      }
      default:
        return null;
    }
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleBack = () => {
    setStepError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const buildApplicationMessage = (referenceId?: string) => {
    const lines = [
      `Hi Frank, I want to request a ₹450 website.`,
      referenceId ? `Reference ID: ${referenceId}` : null,
      `Name: ${values.customerName.trim()}`,
      `Business / Project: ${values.projectName.trim()}`,
      `Website Type: ${values.websiteType}`,
      `Email: ${values.customerEmail.trim()}`,
      `WhatsApp / Handle: ${values.contactHandle.trim()}`,
      `Preferred Method: ${values.contactMethod}`,
      `Requirements: ${values.requirements.trim()}`,
      values.referenceUrl.trim() ? `Reference / Inspiration: ${values.referenceUrl.trim()}` : null,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = async () => {
    for (let s = 1; s <= TOTAL_STEPS; s++) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }

    setStepError(null);
    setSubmission({ status: 'submitting' });

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: values.customerName.trim(),
          projectName: values.projectName.trim(),
          websiteType: values.websiteType,
          requirements: values.requirements.trim(),
          contactMethod: values.contactMethod,
          customerEmail: values.customerEmail.trim(),
          contactHandle: values.contactHandle.trim(),
          referenceUrl: values.referenceUrl.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        id?: string;
        emailNotified?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok || !data?.id) {
        setSubmission({
          status: 'error',
          message:
            data?.error ||
            'Could not save your request on the server. Please send your enquiry directly via WhatsApp or Email below.',
        });
        return;
      }

      setSubmission({
        status: 'saved',
        referenceId: data.id,
        emailNotified: Boolean(data.emailNotified),
      });
    } catch {
      setSubmission({
        status: 'error',
        message:
          'Unable to reach the application server right now. Your details were not saved automatically—use WhatsApp or Email below to send your enquiry directly.',
      });
    }
  };

  const resetForm = () => {
    setValues({
      customerName: '',
      projectName: '',
      websiteType: preselectedCategory || 'Business',
      requirements: '',
      contactMethod: 'WhatsApp',
      customerEmail: '',
      contactHandle: '',
      referenceUrl: '',
    });
    setStep(1);
    setStepError(null);
    setSubmission({ status: 'idle' });
  };

  const appendSuggestion = (snippet: string) => {
    setValues((prev) => {
      const current = prev.requirements.trim();
      if (current.includes(snippet)) return prev;
      return {
        ...prev,
        requirements: current ? `${current}\n• ${snippet}` : `• ${snippet}`,
      };
    });
    setStepError(null);
  };

  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);
  const directEmailHref = buildEmailUrl(
    {
      subject: `Website Request — ${values.projectName.trim() || '₹450 Website'}`,
      body: buildApplicationMessage(
        submission.status === 'saved' ? submission.referenceId : undefined
      ),
    },
    contactConfig.businessEmail
  );

  return (
    <section id="apply" className="relative bg-[#0B0C10] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Text3DReveal reducedMotion={reducedMotion} className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
            Project Application
          </p>
          <h2
            className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Commission Your Website
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#8C919E]">
            Complete six focused steps to share your project brief. We respond directly via Email or
            WhatsApp to begin your ₹450 build.
          </p>
        </Text3DReveal>

        <Section3DStage reducedMotion={reducedMotion} className="mt-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Concierge Specification Rail */}
          <div className="lg:col-span-4">
            <div className="rounded-lg border border-white/12 bg-[#050507] p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C919E]">
                  Brief Progress
                </span>
                <span className="font-mono-num text-xs font-medium text-[#FF5A1F]">
                  {progressPercent}%
                </span>
              </div>

              <div className="mt-4 divide-y divide-white/[0.07]">
                {STEP_LABELS.map((label, idx) => {
                  const num = idx + 1;
                  const isCurrent = step === num;
                  const isDone = num < step;
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={num > step || submission.status === 'saved'}
                      onClick={() => {
                        if (num <= step && submission.status !== 'saved') {
                          setStepError(null);
                          setStep(num);
                        }
                      }}
                      className={`flex w-full items-center justify-between py-3 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'font-semibold text-[#F4F1EA]'
                          : isDone
                          ? 'text-[#B5B9C4] hover:text-[#F4F1EA] cursor-pointer'
                          : 'text-[#606572] cursor-not-allowed'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`font-mono-num ${
                            isCurrent ? 'text-[#FF5A1F]' : isDone ? 'text-[#F4F1EA]' : 'text-[#606572]'
                          }`}
                        >
                          0{num}
                        </span>
                        <span>{label}</span>
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isCurrent ? 'bg-[#FF5A1F]' : isDone ? 'bg-[#F4F1EA]' : 'bg-white/15'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-white/10 pt-5 text-xs text-[#8C919E] space-y-2">
                <div className="flex items-center justify-between">
                  <span>Fixed Package</span>
                  <span className="font-mono-num font-semibold text-[#F4F1EA]">₹450</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Category</span>
                  <span className="text-[#F4F1EA]">{values.websiteType}</span>
                </div>
                {values.projectName.trim() && (
                  <div className="flex items-center justify-between gap-3">
                    <span>Project</span>
                    <span className="truncate text-[#F4F1EA]">{values.projectName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Form Canvas */}
          <div className="lg:col-span-8">
            <div className="rounded-lg border border-white/12 bg-[#050507] p-6 sm:p-10">
              {submission.status === 'saved' ? (
                <div className="py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 text-[#FF5A1F]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]">
                    Website Request Saved
                  </h3>
                  <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#B5B9C4]">
                    Thank you, <span className="font-semibold text-[#F4F1EA]">{values.customerName}</span>.
                    Your request for{' '}
                    <span className="font-semibold text-[#F4F1EA]">{values.projectName}</span> is
                    logged under Reference{' '}
                    <span className="font-mono-num font-semibold text-[#FF5A1F]">
                      {submission.referenceId}
                    </span>
                    {submission.emailNotified ? ' and an email notification was delivered.' : '.'}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={buildWhatsAppUrl(
                        buildApplicationMessage(submission.referenceId),
                        contactConfig.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#F4F1EA] px-6 py-3 text-sm font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors"
                    >
                      <span>Message on WhatsApp Now</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>

                    {directEmailHref && (
                      <a
                        href={directEmailHref}
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:border-[#FF5A1F] transition-colors"
                      >
                        <Mail className="h-4 w-4 text-[#FF5A1F]" />
                        <span>Send Copy via Email</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-white/12 px-5 py-3 text-sm font-medium text-[#8C919E] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Submit Another</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4 text-xs text-[#8C919E]">
                    <span className="font-mono-num text-[#F4F1EA]">
                      Step 0{step} / 0{TOTAL_STEPS}
                    </span>
                    <span>{STEP_LABELS[step - 1]}</span>
                  </div>

                  {/* Animated Step Panels */}
                  <div className="min-h-[270px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={step}
                        initial={reducedMotion ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, x: -14 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {step === 1 && (
                          <div>
                            <label
                              htmlFor="customer-name"
                              className="block font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]"
                            >
                              What is your name?
                            </label>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              So I know who I&apos;m crafting this website for.
                            </p>
                            <input
                              id="customer-name"
                              type="text"
                              value={values.customerName}
                              onChange={(e) => {
                                setValues((v) => ({ ...v, customerName: e.target.value }));
                                setStepError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleNext();
                                }
                              }}
                              placeholder="e.g., Aarav Sharma"
                              className="mt-6 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3.5 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                            />
                          </div>
                        )}

                        {step === 2 && (
                          <div>
                            <label
                              htmlFor="project-name"
                              className="block font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]"
                            >
                              What is your business or project name?
                            </label>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              This will appear as the centerpiece title or brand mark of your site.
                            </p>
                            <input
                              id="project-name"
                              type="text"
                              value={values.projectName}
                              onChange={(e) => {
                                setValues((v) => ({ ...v, projectName: e.target.value }));
                                setStepError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleNext();
                                }
                              }}
                              placeholder="e.g., Spice Garden Bistro or Aarav Portfolio"
                              className="mt-6 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3.5 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                            />
                          </div>
                        )}

                        {step === 3 && (
                          <div>
                            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]">
                              What type of website do you want?
                            </p>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              Choose the discipline that best matches your goals.
                            </p>
                            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                              {WEBSITE_TYPES.map((type) => {
                                const selected = values.websiteType === type;
                                return (
                                  <button
                                    key={type}
                                    type="button"
                                    onClick={() => {
                                      setValues((v) => ({ ...v, websiteType: type }));
                                      setStepError(null);
                                    }}
                                    className={`min-h-[52px] rounded-md border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                                      selected
                                        ? 'border-[#FF5A1F] bg-[#FF5A1F]/12 text-[#F4F1EA]'
                                        : 'border-white/12 bg-[#0B0C10] text-[#8C919E] hover:border-white/30 hover:text-[#F4F1EA]'
                                    }`}
                                  >
                                    {type}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {step === 4 && (
                          <div>
                            <label
                              htmlFor="website-requirements"
                              className="block font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]"
                            >
                              Describe your website requirements
                            </label>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              Share the sections, style, palette, or essential details you want on
                              your page.
                            </p>
                            <textarea
                              id="website-requirements"
                              rows={4}
                              value={values.requirements}
                              onChange={(e) => {
                                setValues((v) => ({ ...v, requirements: e.target.value }));
                                setStepError(null);
                              }}
                              placeholder="Tell me about your services, preferred aesthetics, sections, or goals..."
                              className="mt-5 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3 text-sm sm:text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                            />
                            <div className="mt-3 flex flex-wrap gap-2">
                              {REQUIREMENT_SUGGESTIONS.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() => appendSuggestion(item)}
                                  className="rounded border border-white/12 bg-[#0B0C10] px-3 py-1.5 text-xs text-[#8C919E] hover:border-[#FF5A1F]/60 hover:text-[#F4F1EA] transition-colors cursor-pointer"
                                >
                                  + {item}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {step === 5 && (
                          <div>
                            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]">
                              How should we reach out to you?
                            </p>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              Select your preferred channel and provide both your Email and WhatsApp
                              or social handle.
                            </p>

                            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                              {CONTACT_METHODS.map((method) => {
                                const selected = values.contactMethod === method;
                                return (
                                  <button
                                    key={method}
                                    type="button"
                                    onClick={() => {
                                      setValues((v) => ({ ...v, contactMethod: method }));
                                      setStepError(null);
                                    }}
                                    className={`min-h-[46px] rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                                      selected
                                        ? 'border-[#FF5A1F] bg-[#FF5A1F]/12 text-[#F4F1EA]'
                                        : 'border-white/12 bg-[#0B0C10] text-[#8C919E] hover:border-white/30 hover:text-[#F4F1EA]'
                                    }`}
                                  >
                                    {method}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <label htmlFor="customer-email" className="block text-xs font-medium text-[#8C919E]">
                                  Your Email Address
                                </label>
                                <input
                                  id="customer-email"
                                  type="email"
                                  value={values.customerEmail}
                                  onChange={(e) => {
                                    setValues((v) => ({ ...v, customerEmail: e.target.value }));
                                    setStepError(null);
                                  }}
                                  placeholder="you@example.com"
                                  className="mt-2 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                                />
                              </div>

                              <div>
                                <label htmlFor="contact-handle" className="block text-xs font-medium text-[#8C919E]">
                                  WhatsApp Number or {values.contactMethod} Handle
                                </label>
                                <input
                                  id="contact-handle"
                                  type="text"
                                  value={values.contactHandle}
                                  onChange={(e) => {
                                    setValues((v) => ({ ...v, contactHandle: e.target.value }));
                                    setStepError(null);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleNext();
                                    }
                                  }}
                                  placeholder="e.g., +91 98XXXXXXXX or @username"
                                  className="mt-2 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 6 && (
                          <div>
                            <label
                              htmlFor="reference-url"
                              className="block font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]"
                            >
                              Optional reference or design inspiration
                            </label>
                            <p className="mt-2 text-sm text-[#8C919E]">
                              Share a link or visual direction you admire—or leave blank for a
                              ground-up studio concept.
                            </p>
                            <input
                              id="reference-url"
                              type="text"
                              value={values.referenceUrl}
                              onChange={(e) => {
                                setValues((v) => ({ ...v, referenceUrl: e.target.value }));
                                setStepError(null);
                              }}
                              placeholder="e.g., https://example.com or dark minimalist copper tone"
                              className="mt-5 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3.5 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
                            />

                            {/* Summary Review */}
                            <div className="mt-6 rounded-md border border-white/10 bg-[#0B0C10] p-5 text-xs sm:text-sm">
                              <p className="font-semibold text-[#F4F1EA]">Application Summary</p>
                              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-[#8C919E]">
                                <p>
                                  Name: <span className="text-[#F4F1EA]">{values.customerName}</span>
                                </p>
                                <p>
                                  Project: <span className="text-[#F4F1EA]">{values.projectName}</span>
                                </p>
                                <p>
                                  Type: <span className="text-[#FF5A1F]">{values.websiteType}</span>
                                </p>
                                <p>
                                  Email: <span className="text-[#F4F1EA]">{values.customerEmail}</span>
                                </p>
                                <p className="sm:col-span-2">
                                  Reach via:{' '}
                                  <span className="text-[#F4F1EA]">
                                    {values.contactMethod} · {values.contactHandle}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Validation Error */}
                  {stepError && (
                    <div
                      role="alert"
                      className="mt-5 flex items-center gap-2.5 rounded-md border border-red-400/35 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                      <span>{stepError}</span>
                    </div>
                  )}

                  {/* Server Error + Direct WhatsApp & Email Fallback */}
                  {submission.status === 'error' && (
                    <div
                      role="alert"
                      className="mt-5 rounded-md border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-100"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                        <div>
                          <p className="font-semibold text-[#F4F1EA]">Backend Submission Unavailable</p>
                          <p className="mt-1 text-amber-100/90">{submission.message}</p>
                          <div className="mt-3 flex flex-wrap gap-3">
                            <a
                              href={buildWhatsAppUrl(
                                buildApplicationMessage(),
                                contactConfig.whatsappNumber
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#F4F1EA] px-4 py-2 text-xs font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors"
                            >
                              <span>Send Application via WhatsApp</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            {directEmailHref && (
                              <a
                                href={directEmailHref}
                                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/25 bg-[#050507] px-4 py-2 text-xs font-semibold text-[#F4F1EA] hover:border-[#FF5A1F] transition-colors"
                              >
                                <Mail className="h-3.5 w-3.5" />
                                <span>Send via Email</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step Controls */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={step === 1 || submission.status === 'submitting'}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-5 py-2.5 text-sm font-medium text-[#B5B9C4] transition-colors hover:border-white/30 hover:text-[#F4F1EA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back</span>
                    </button>

                    {step < TOTAL_STEPS ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#F4F1EA] px-6 py-2.5 text-sm font-semibold text-[#050507] transition-colors hover:bg-[#FF5A1F] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                      >
                        <span>Continue</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submission.status === 'submitting'}
                        className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md bg-[#FF5A1F] px-6 py-3 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#FF743F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                      >
                        {submission.status === 'submitting' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Website Request</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          </div>
        </Section3DStage>
      </div>
    </section>
  );
}
