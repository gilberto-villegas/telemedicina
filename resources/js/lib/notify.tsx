import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface ConfirmDialogOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

type Listener = () => void;

class NotificationManager {
  private toasts: ToastItem[] = [];
  private confirmDialog: ConfirmDialogOptions | null = null;
  private listeners: Set<Listener> = new Set();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener());
  }

  getToasts(): ToastItem[] {
    return this.toasts;
  }

  getConfirmDialog(): ConfirmDialogOptions | null {
    return this.confirmDialog;
  }

  show(type: ToastType, message: string, duration = 4000) {
    const id = Math.random().toString(36).substring(2, 9);
    const toast: ToastItem = { id, type, message, duration };
    this.toasts = [...this.toasts, toast];
    this.notifyListeners();

    if (duration > 0) {
      setTimeout(() => {
        this.dismiss(id);
      }, duration);
    }
    return id;
  }

  success(message: string, duration = 4000) {
    return this.show('success', message, duration);
  }

  error(message: string, duration = 5000) {
    return this.show('error', message, duration);
  }

  info(message: string, duration = 4000) {
    return this.show('info', message, duration);
  }

  dismiss(id: string) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.notifyListeners();
  }

  confirm(options: ConfirmDialogOptions) {
    this.confirmDialog = options;
    this.notifyListeners();
  }

  closeConfirm() {
    if (this.confirmDialog?.onCancel) {
      this.confirmDialog.onCancel();
    }
    this.confirmDialog = null;
    this.notifyListeners();
  }

  acceptConfirm() {
    if (this.confirmDialog?.onConfirm) {
      this.confirmDialog.onConfirm();
    }
    this.confirmDialog = null;
    this.notifyListeners();
  }
}

export const notify = new NotificationManager();

export function ToastContainer() {
  const [, setTick] = useState(0);

  useEffect(() => {
    return notify.subscribe(() => setTick((t) => t + 1));
  }, []);

  const toasts = notify.getToasts();
  const confirm = notify.getConfirmDialog();

  return (
    <>
      {/* Toast notifications container */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg transition-all transform animate-in slide-in-from-top-3 fade-in duration-200 ${
                isSuccess
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : isError
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-blue-50 text-blue-800 border-blue-200'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {isError && <AlertCircle className="w-5 h-5 text-rose-600" />}
                {!isSuccess && !isError && <Info className="w-5 h-5 text-blue-600" />}
              </div>
              <div className="flex-1 text-sm font-medium leading-relaxed select-text">
                {toast.message}
              </div>
              <button
                type="button"
                onClick={() => notify.dismiss(toast.id)}
                className={`shrink-0 p-1 rounded-lg transition-colors cursor-pointer ${
                  isSuccess
                    ? 'hover:bg-emerald-100 text-emerald-700'
                    : isError
                    ? 'hover:bg-rose-100 text-rose-700'
                    : 'hover:bg-blue-100 text-blue-700'
                }`}
                aria-label="Cerrar notificación"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {confirm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {confirm.title || 'Confirmación requerida'}
                </h3>
                <p className="text-sm font-medium text-slate-600 mt-1 leading-relaxed">
                  {confirm.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => notify.closeConfirm()}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                {confirm.cancelText || 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={() => notify.acceptConfirm()}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {confirm.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
