'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Download, ExternalLink, QrCode, RefreshCw, Smartphone } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';

export function TransformQrCard() {
  const [baseUrl, setBaseUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [detecting, setDetecting] = useState(true);

  async function detectDynamicOrigin() {
    if (typeof window === 'undefined') return;
    setDetecting(true);
    try {
      const origin = window.location.origin;
      const isLocalhost =
        origin.includes('localhost') || origin.includes('127.0.0.1');

      if (!isLocalhost) {
        setBaseUrl(origin);
        return;
      }

      const port = window.location.port || '3000';
      const res = await fetch(`/api/network-info?port=${encodeURIComponent(port)}`);
      const data = await res.json();
      setBaseUrl(data.lanUrl || origin);
    } catch {
      setBaseUrl(window.location.origin);
    } finally {
      setDetecting(false);
    }
  }

  useEffect(() => {
    detectDynamicOrigin();
  }, []);

  const targetUrl = baseUrl ? `${baseUrl.replace(/\/$/, '')}/transform` : '';

  useEffect(() => {
    if (!targetUrl) return;
    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#08090d', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [targetUrl]);

  return (
    <Card className="border-rose-800/35 bg-white/[0.03] backdrop-blur-md">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex flex-col items-center justify-center text-center space-y-3">
          <div className="rounded-2xl bg-white p-3 shadow-xl">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="Scan to Transform QR Code" className="h-44 w-44" />
            ) : (
              <div className="h-44 w-44 flex items-center justify-center text-xs text-zinc-500">
                {detecting ? 'Detecting device URL...' : 'Generating QR...'}
              </div>
            )}
          </div>
          {qrDataUrl && (
            <a href={qrDataUrl} download="ironcore-transform-qr.png">
              <Button size="sm" variant="outline">
                <Download className="h-3.5 w-3.5" />
                Download QR PNG
              </Button>
            </a>
          )}
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-900/25 px-3 py-1 text-xs font-semibold text-rose-300">
            <QrCode className="h-3.5 w-3.5" />
            MOBILE TRANSFORMATION QR
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Scan on Any Device: &ldquo;Do you want to transform?&rdquo;
          </h3>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Automatically adapts to your active domain or Wi-Fi network IP so any mobile phone
            can scan and open the{' '}
            <strong className="text-white">&ldquo;Do you want to transform?&rdquo;</strong> screen.
          </p>

          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-zinc-400">
              Dynamic QR Target URL
            </label>
            <div className="flex gap-2">
              <Input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="Auto-detected URL..."
                className="text-xs font-mono"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={detectDynamicOrigin}
                title="Re-detect active URL"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/transform" target="_blank">
              <Button size="sm">
                <Smartphone className="h-3.5 w-3.5" />
                Preview /transform UI
                <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
