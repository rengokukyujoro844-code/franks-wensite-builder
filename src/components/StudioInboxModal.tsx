import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Settings,
  X,
} from 'lucide-react';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  type StudioContactConfig,
} from '../config/studio';

interface AdminApplication {
  id: string;
  customerName: string;
  projectName: string;
  websiteType: string;
  requirements: string;
  contactMethod: string;
  customerEmail: string;
  contactHandle: string;
  referenceUrl: string;
  status: string;
  createdAt: string;
}

interface StudioInboxModalProps {
  open: boolean;
  onClose: () => void;
  contactConfig: StudioContactConfig;
  onContactUpdated: (updated: Partial<StudioContactConfig>) => void;
}

const STATUS_OPTIONS = ['New', 'Contacted', 'In Progress', 'Completed'];

export default function StudioInboxModal({
  open,
  onClose,
  contactConfig,
  onContactUpdated,
}: StudioInboxModalProps) {
  // Token kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [hasPasscode, setHasPasscode] = useState<boolean>(true);
  const [smtpConfigured, setSmtpConfigured] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'leads' | 'settings'>('leads');
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Email Outreach Composer state
  const [replyTarget, setReplyTarget] = useState<AdminApplication | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyStatus, setReplyStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [sendingReply, setSendingReply] = useState(false);

  // Contact Settings state
  const [whatsappField, setWhatsappField] = useState(contactConfig.whatsappNumber);
  const [emailField, setEmailField] = useState(contactConfig.businessEmail);
  const [telegramField, setTelegramField] = useState(contactConfig.telegramUsername);
  const [phoneField, setPhoneField] = useState(contactConfig.businessPhone);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  useEffect(() => {
    setWhatsappField(contactConfig.whatsappNumber);
    setEmailField(contactConfig.businessEmail);
    setTelegramField(contactConfig.telegramUsername);
    setPhoneField(contactConfig.businessPhone);
  }, [contactConfig]);

  useEffect(() => {
    if (!open) return;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: { hasPasscode?: boolean; smtpConfigured?: boolean }) => {
        setHasPasscode(Boolean(data.hasPasscode));
        setSmtpConfigured(Boolean(data.smtpConfigured));
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const fetchApplications = async (authToken: string) => {
    setLoadingLeads(true);
    try {
      const res = await fetch('/api/admin/applications', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { applications?: AdminApplication[] };
      setApplications(Array.isArray(data.applications) ? data.applications : []);
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    if (open && token) {
      fetchApplications(token);
    }
  }, [open, token]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = hasPasscode ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json().catch(() => null)) as { token?: string; error?: string } | null;
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setHasPasscode(true);
      setToken(data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    }
  };

  const openReplyComposer = (app: AdminApplication) => {
    setReplyTarget(app);
    setReplySubject(`Regarding your ${app.projectName} website request (${app.id})`);
    setReplyBody(
      `Hi ${app.customerName},\n\nThanks for submitting your request for "${app.projectName}" (${app.websiteType} website — ₹450 plan).\n\nI'd love to discuss your layout and start building your preview. Let me know a good time to chat!\n\nBest,\nFrank Bhatiwal`
    );
    setReplyStatus(null);
  };

  const handleSendSmtpReply = async () => {
    if (!token || !replyTarget) return;
    setSendingReply(true);
    setReplyStatus(null);
    try {
      const res = await fetch('/api/admin/reply-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: replyTarget.customerEmail,
          subject: replySubject,
          message: replyBody,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setReplyStatus({
          type: 'err',
          text: data?.error || 'Could not send via SMTP. Use Launch Email App below.',
        });
        return;
      }
      setReplyStatus({ type: 'ok', text: `Email sent to ${replyTarget.customerEmail}` });
      await handleStatusChange(replyTarget.id, 'Contacted');
    } catch {
      setReplyStatus({ type: 'err', text: 'Network error while sending email.' });
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      const res = await fetch('/api/admin/studio-contact', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          whatsappNumber: whatsappField,
          businessEmail: emailField,
          telegramUsername: telegramField,
          businessPhone: phoneField,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        contact?: Partial<StudioContactConfig>;
        error?: string;
      } | null;
      if (!res.ok || !data?.contact) {
        setSettingsMsg(data?.error || 'Could not save settings.');
        return;
      }
      onContactUpdated(data.contact);
      setSettingsMsg('Live contact settings saved and updated across the website.');
    } catch {
      setSettingsMsg('Failed to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const buildCustomerWhatsAppHref = (app: AdminApplication) => {
    const digits = app.contactHandle.replace(/[^\d]/g, '');
    const msg = `Hi ${app.customerName}, this is Frank Bhatiwal regarding your ₹450 website request for "${app.projectName}" (Ref: ${app.id}). Let's discuss your design!`;
    if (digits.length >= 10) {
      return buildWhatsAppUrl(msg, digits);
    }
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-inbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-white/15 bg-[#0B0C10] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FF5A1F]/15 text-[#FF5A1F]">
              <Inbox className="h-5 w-5" />
            </span>
            <div>
              <h2 id="studio-inbox-title" className="font-display text-lg font-bold text-[#F4F1EA]">
                Studio Outreach Inbox
              </h2>
              <p className="text-xs text-[#8C919E]">
                View customer requests and reach out via WhatsApp or Email
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={() => setToken(null)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/12 px-3 py-1.5 text-xs font-medium text-[#8C919E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Inbox"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#8C919E] hover:text-[#F4F1EA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#050507] p-6">
          {!token ? (
            <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#FF5A1F]/15 text-[#FF5A1F]">
                <KeyRound className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#F4F1EA]">
                {hasPasscode ? 'Sign In to Studio Inbox' : 'Create Your Studio Passcode'}
              </h3>
              <p className="mt-2 text-sm text-[#8C919E]">
                {hasPasscode
                  ? 'Enter your studio passcode to view client applications and reply via Email or WhatsApp.'
                  : 'First-time setup: choose a passcode (at least 6 characters) to protect your customer inbox and outreach settings.'}
              </p>

              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder={hasPasscode ? 'Enter passcode' : 'Choose a passcode (min 6 chars)'}
                className="mt-5 w-full rounded-md border border-white/15 bg-[#0B0C10] px-4 py-3 text-base text-[#F4F1EA] placeholder-[#5F6470] focus:border-[#FF5A1F] focus:outline-none"
              />

              {authError && <p className="mt-3 text-sm text-red-400">{authError}</p>}

              <button
                type="submit"
                disabled={authLoading}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#F4F1EA] px-5 py-3 text-sm font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>{hasPasscode ? 'Unlock Studio Inbox' : 'Set Passcode & Open Inbox'}</span>
                )}
              </button>
            </form>
          ) : (
            <div>
              {/* Tabs */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 rounded-md border border-white/12 bg-[#0B0C10] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold cursor-pointer ${
                      activeTab === 'leads'
                        ? 'bg-[#F4F1EA] text-[#050507]'
                        : 'text-[#8C919E] hover:text-[#F4F1EA]'
                    }`}
                  >
                    <Inbox className="h-3.5 w-3.5" />
                    <span>Customer Enquiries ({applications.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold cursor-pointer ${
                      activeTab === 'settings'
                        ? 'bg-[#F4F1EA] text-[#050507]'
                        : 'text-[#8C919E] hover:text-[#F4F1EA]'
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>Your WhatsApp &amp; Email Settings</span>
                  </button>
                </div>
              </div>

              {activeTab === 'settings' ? (
                <form
                  onSubmit={handleSaveSettings}
                  className="mx-auto max-w-xl space-y-4 rounded-lg border border-white/12 bg-[#0B0C10] p-6"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#F4F1EA]">
                      Configure Public Contact Channels
                    </h3>
                    <p className="mt-1 text-xs text-[#8C919E]">
                      Set the WhatsApp number and Email address visitors see on your website so they
                      can reach out to you directly.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#8C919E]">
                      Business WhatsApp Number (digits with country code, e.g. 919876543210)
                    </label>
                    <input
                      type="text"
                      value={whatsappField}
                      onChange={(e) => setWhatsappField(e.target.value)}
                      placeholder="9198XXXXXXXX"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#8C919E]">
                      Business Email Address
                    </label>
                    <input
                      type="email"
                      value={emailField}
                      onChange={(e) => setEmailField(e.target.value)}
                      placeholder="you@gmail.com"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#8C919E]">
                        Telegram Username (without @)
                      </label>
                      <input
                        type="text"
                        value={telegramField}
                        onChange={(e) => setTelegramField(e.target.value)}
                        placeholder="frankbhatiwal"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#8C919E]">
                        Business Phone (display format)
                      </label>
                      <input
                        type="text"
                        value={phoneField}
                        onChange={(e) => setPhoneField(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                  </div>

                  {settingsMsg && (
                    <p className="flex items-center gap-2 text-xs text-[#FF5A1F]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{settingsMsg}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#F4F1EA] px-6 py-2.5 text-sm font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {savingSettings ? 'Saving...' : 'Save Contact Settings'}
                  </button>
                </form>
              ) : loadingLeads ? (
                <div className="flex items-center justify-center py-12 text-sm text-[#8C919E]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#FF5A1F]" />
                  Loading customer requests...
                </div>
              ) : applications.length === 0 ? (
                <div className="rounded-lg border border-white/12 bg-[#0B0C10] p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[#F4F1EA]">
                    No customer requests yet
                  </p>
                  <p className="mt-1 text-sm text-[#8C919E]">
                    When visitors submit the 6-step application form, they appear here with instant
                    WhatsApp and Email outreach buttons.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const customerMailto = buildEmailUrl({
                      to: app.customerEmail,
                      subject: `Regarding your ${app.projectName} website (${app.id})`,
                      body: `Hi ${app.customerName},\n\nThanks for reaching out about your ${app.websiteType} website "${app.projectName}". Let's connect to finalize your design!\n\nBest,\nFrank Bhatiwal`,
                    });

                    return (
                      <div
                        key={app.id}
                        className="rounded-lg border border-white/12 bg-[#0B0C10] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#FF5A1F]">
                              <span className="font-mono-num">{app.id}</span> · {app.websiteType} ·{' '}
                              {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-bold text-[#F4F1EA]">
                              {app.projectName} —{' '}
                              <span className="font-normal text-[#B5B9C4]">{app.customerName}</span>
                            </h3>
                          </div>

                          <select
                            aria-label={`Status for ${app.projectName}`}
                            value={app.status || 'New'}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                            className="rounded-md border border-white/15 bg-[#050507] px-3 py-1.5 text-xs font-semibold text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#B5B9C4]">
                          {app.requirements}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#8C919E]">
                          <span>
                            Email: <strong className="text-[#F4F1EA]">{app.customerEmail || '—'}</strong>
                          </span>
                          <span>
                            Handle / WhatsApp:{' '}
                            <strong className="text-[#F4F1EA]">{app.contactHandle}</strong>
                          </span>
                          <span>
                            Prefers: <strong className="text-[#FF5A1F]">{app.contactMethod}</strong>
                          </span>
                        </div>

                        {/* One-Click Customer Outreach Buttons */}
                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                          <a
                            href={buildCustomerWhatsAppHref(app)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleStatusChange(app.id, 'Contacted')}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#F4F1EA] px-4 py-2 text-xs font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Reach Out on WhatsApp</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>

                          {app.customerEmail && (
                            <button
                              type="button"
                              onClick={() => openReplyComposer(app)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#FF5A1F]/45 bg-[#050507] px-4 py-2 text-xs font-semibold text-[#FF5A1F] hover:bg-[#FF5A1F]/10 transition-colors cursor-pointer"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              <span>Compose Email Reply</span>
                            </button>
                          )}

                          {customerMailto && (
                            <a
                              href={customerMailto}
                              onClick={() => handleStatusChange(app.id, 'Contacted')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#B5B9C4] hover:text-[#F4F1EA] transition-colors"
                            >
                              <span>Open Mail App</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {/* Inline Email Reply Composer */}
                        {replyTarget?.id === app.id && (
                          <div className="mt-4 rounded-md border border-[#FF5A1F]/35 bg-[#050507] p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-semibold text-[#FF5A1F]">
                                Reply to {app.customerEmail}
                              </p>
                              <button
                                type="button"
                                onClick={() => setReplyTarget(null)}
                                className="text-xs text-[#8C919E] hover:text-[#F4F1EA] cursor-pointer"
                              >
                                Close
                              </button>
                            </div>
                            <input
                              type="text"
                              value={replySubject}
                              onChange={(e) => setReplySubject(e.target.value)}
                              className="w-full rounded-md border border-white/15 bg-[#0B0C10] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                            />
                            <textarea
                              rows={4}
                              value={replyBody}
                              onChange={(e) => setReplyBody(e.target.value)}
                              className="w-full rounded-md border border-white/15 bg-[#0B0C10] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#FF5A1F] focus:outline-none"
                            />
                            {replyStatus && (
                              <p
                                className={`text-xs ${
                                  replyStatus.type === 'ok' ? 'text-[#F4F1EA]' : 'text-amber-300'
                                }`}
                              >
                                {replyStatus.text}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-2">
                              {smtpConfigured && (
                                <button
                                  type="button"
                                  onClick={handleSendSmtpReply}
                                  disabled={sendingReply}
                                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FF5A1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FF743F] disabled:opacity-60 cursor-pointer"
                                >
                                  {sendingReply ? 'Sending...' : 'Send Email Now'}
                                </button>
                              )}
                              {customerMailto && (
                                <a
                                  href={buildEmailUrl({
                                    to: app.customerEmail,
                                    subject: replySubject,
                                    body: replyBody,
                                  }) || customerMailto}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-4 py-2 text-xs font-semibold text-[#F4F1EA] hover:border-[#FF5A1F]"
                                >
                                  <span>Launch Mail App</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
