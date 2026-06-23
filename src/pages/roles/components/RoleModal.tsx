import type { ReactNode } from "react";

interface RoleModalProps {
  children: ReactNode;
  onClose: () => void;
}

export default function RoleModal({ children, onClose }: RoleModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800 w-full max-w-3xl">
        {/* CLOSE */}
        <div className="flex justify-end mb-2">
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            X
          </button>
        </div>

        {/* CONTENT */}
        {children}
      </div>
    </div>
  );
}
