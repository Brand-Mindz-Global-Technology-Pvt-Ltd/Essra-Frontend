import { useEffect, useRef } from 'react';

export default function AdminDialog({
  title,
  children,
  onClose,
  busy = false,
  wide = false,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className={`m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] ${wide ? 'max-w-[1000px]' : 'max-w-[550px]'} overflow-x-hidden overflow-y-auto rounded-xl border border-[#e8dec8] bg-white p-6 text-[#202020] shadow-xl backdrop:bg-black/50`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <button
          type="button"
          disabled={busy}
          aria-label="Close dialog"
          className="rounded p-2 text-lg"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
