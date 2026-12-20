"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export type ToastVariant = "success" | "warning" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
  dismiss: () => {},
});

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "bg-white border-graphite-200 border-l-4 border-l-status-success text-graphite-900",
  warning: "bg-white border-graphite-200 border-l-4 border-l-status-warning text-graphite-900",
  error: "bg-white border-graphite-200 border-l-4 border-l-status-error text-graphite-900",
  info: "bg-white border-graphite-200 border-l-4 border-l-teal-600 text-graphite-900",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, description, variant }: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((item) => {
          const Icon =
            item.variant === "success"
              ? CheckCircle2
              : item.variant === "warning"
                ? AlertTriangle
                : item.variant === "error"
                  ? XCircle
                  : Info;
          const iconColor =
            item.variant === "success"
              ? "text-status-success"
              : item.variant === "warning"
                ? "text-status-warning"
                : item.variant === "error"
                  ? "text-status-error"
                  : "text-teal-600";

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto border rounded-sm shadow-md p-3.5 flex items-start gap-3 ${VARIANT_STYLES[item.variant]}`}
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-graphite-900">{item.title}</p>
                {item.description && (
                  <p className="text-xs text-graphite-700 mt-0.5">{item.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="p-1 text-graphite-500 hover:text-graphite-900 transition-colors duration-150"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
