import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

/** Opens/closes a native <dialog> as a modal in step with `open`. */
function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return ref;
}

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog> gives focus trapping, Escape and top-layer for free. */
export function Dialog({ open, title, onClose, children }: DialogProps) {
  const ref = useModalDialog(open);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="animate-fade-in m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl bg-white p-0 shadow-xl"
    >
      {open && <div className="p-6">{children}</div>}
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} title={title} onClose={onCancel}>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{body}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Side sheet on the inline-end edge (right in LTR, left in RTL). */
export function Drawer({ open, title, onClose, children }: DrawerProps) {
  const ref = useModalDialog(open);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="animate-fade-in ms-auto me-0 h-dvh max-h-dvh w-full max-w-md bg-white p-0 shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <DrawerHeader title={title} onClose={onClose} />
        {open && children}
      </div>
    </dialog>
  );
}

function DrawerHeader({ title, onClose }: Pick<DrawerProps, 'title' | 'onClose'>) {
  const { t } = useTranslation();
  return (
    <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
      <h2 className="flex-1 truncate font-semibold text-slate-900">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label={t('common.close')}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </header>
  );
}
