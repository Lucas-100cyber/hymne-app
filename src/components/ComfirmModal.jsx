
import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSongLibrary } from "../context/SongLibraryContext";

export default function ConfirmModal({
  isOpen,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}) {
  const { t } = useSongLibrary();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={onCancel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            aria-label={t("Close")}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <AlertTriangle size={27} />
        </div>

        <div className="text-center">
          <h2
            id="confirm-title"
            className="text-lg font-bold text-gray-900"
          >
            {title}
          </h2>

          <p
            id="confirm-message"
            className="mt-2 text-sm leading-6 text-gray-500"
          >
            {message}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600"
          >
            {confirmText}
          </button>
        </div>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>
  );
}
