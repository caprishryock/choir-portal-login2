import { useEffect, useRef } from "react";

type Props = {
  onDecode: (text: string) => void;
  onError?: (err: string) => void;
};

const REGION_ID = "qr-scanner-region";

export function QrScanner({ onDecode, onError }: Props) {
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const decodedOnceRef = useRef(false);
  const onDecodeRef = useRef(onDecode);
  const onErrorRef = useRef(onError);
  onDecodeRef.current = onDecode;
  onErrorRef.current = onError;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        const instance = new Html5Qrcode(REGION_ID);
        scannerRef.current = {
          stop: () => instance.stop().catch(() => {}),
          clear: () => instance.clear(),
        };

        await instance.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            if (decodedOnceRef.current) return;
            decodedOnceRef.current = true;
            onDecodeRef.current(decodedText);
          },
          () => {
            // ignore per-frame decode errors
          },
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to start camera";
        onErrorRef.current?.(msg);
      }
    })();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s) {
        s.stop().then(() => {
          try {
            s.clear();
          } catch {
            // noop
          }
        });
      }
    };
  }, []);

  return (
    <div
      id={REGION_ID}
      className="w-full overflow-hidden rounded-xl border border-border bg-muted"
      style={{ maxWidth: 320 }}
    />
  );
}
