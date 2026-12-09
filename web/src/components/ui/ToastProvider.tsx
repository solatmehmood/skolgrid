"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

export type ToastTone = "ok" | "error" | "warn" | "info";

interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  toast: (title: string, tone?: ToastTone, detail?: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

let toastSeq = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, tone: ToastTone = "info", detail?: string) => {
      const id = ++toastSeq;
      setItems((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => dismiss(id), 3600);
    },
    [dismiss]
  );

  const iconFor = (tone: ToastTone) => {
    if (tone === "ok") return <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />;
    if (tone === "error") return <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />;
    if (tone === "warn") return <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />;
    return <Info className="h-4 w-4 text-blue-600 shrink-0" />;
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[150] flex w-[min(360px,calc(100vw-24px))] flex-col gap-2 pointer-events-none"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 shadow-sg-lg"
          >
            <div className="mt-0.5">{iconFor(item.tone)}</div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-ink">{item.title}</div>
              {item.detail ? (
                <div className="mt-0.5 text-[12px] text-ink-muted">{item.detail}</div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-ink-muted hover:bg-fill hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
