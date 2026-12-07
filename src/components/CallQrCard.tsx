import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Phone, QrCode } from 'lucide-react';
import { Card3DTilt } from './motion/Motion3D';

interface CallQrCardProps {
  phoneDisplay: string;
  telHref: string | null;
  reducedMotion: boolean;
  onFallbackAction: () => void;
}

export default function CallQrCard({
  phoneDisplay,
  telHref,
  reducedMotion,
  onFallbackAction,
}: CallQrCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!telHref) {
      setQrDataUrl(null);
      return;
    }

    setQrError(false);
    QRCode.toDataURL(telHref, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#050507',
        light: '#F4F1EA',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [telHref]);

  return (
    <Card3DTilt
      reducedMotion={reducedMotion}
      intensity={5}
      glowColor="rgba(255, 90, 31, 0.12)"
      className="mt-6 border border-white/12 bg-[#050507] p-6 sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Bone-Ivory QR Pass Tile */}
        <div className="lg:col-span-4 flex justify-center lg:justify-start">
          <div
            className="relative inline-flex flex-col items-center rounded-md bg-[#F4F1EA] p-4 text-[#050507] shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            style={reducedMotion ? undefined : { transform: 'translateZ(20px)' }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-[#FF5A1F]"
            />

            {telHref && qrDataUrl && !qrError ? (
              <img
                src={qrDataUrl}
                alt={`QR code to call ${phoneDisplay}`}
                width={176}
                height={176}
                className="h-44 w-44 rounded-sm object-contain"
              />
            ) : (
              <div className="flex h-44 w-44 flex-col items-center justify-center rounded-sm border border-[#050507]/15 bg-[#ECE8DE] p-4 text-center">
                <QrCode className="h-8 w-8 text-[#FF5A1F]" />
                <span className="mt-2 text-xs font-medium text-[#050507]/75">
                  {telHref ? 'Generating QR…' : 'Set phone in Studio Inbox'}
                </span>
              </div>
            )}

            <div className="mt-3 flex w-full items-center justify-between border-t border-[#050507]/12 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#050507]/80">
              <span>Scan to Call</span>
              <span className="font-mono-num text-[#FF5A1F]">TEL</span>
            </div>
          </div>
        </div>

        {/* Right Editorial Call Details & Direct Actions */}
        <div
          className="lg:col-span-8"
          style={reducedMotion ? undefined : { transform: 'translateZ(14px)' }}
        >
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
            Instant Mobile Dial
          </p>
          <h3 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]">
            Scan With Your Camera to Call Directly.
          </h3>
          <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#8C919E]">
            Browsing on desktop? Point your phone&apos;s camera at this QR code to open the dialer
            immediately—or tap below if you&apos;re already on mobile.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {telHref ? (
              <>
                <a
                  href={telHref}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md bg-[#F4F1EA] px-6 py-3 text-sm font-semibold text-[#050507] transition-colors hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  <span className="font-mono-num">Call {phoneDisplay}</span>
                </a>

                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`frank-bhatiwal-call-qr-${phoneDisplay.replace(/[^\d]/g, '') || 'studio'}.png`}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-white/15 bg-[#0B0C10] px-5 py-3 text-sm font-semibold text-[#F4F1EA] transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F] whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download QR</span>
                  </a>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={onFallbackAction}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md bg-[#F4F1EA] px-6 py-3 text-sm font-semibold text-[#050507] transition-colors hover:bg-[#FF5A1F] hover:text-white cursor-pointer"
              >
                <Phone className="h-4 w-4" />
                <span>Request Callback via Brief Form</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Card3DTilt>
  );
}
