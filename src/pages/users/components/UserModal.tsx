export default function UserModal({ children, onClose }: any) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
      <div className="bg-[#0b1120] p-6 rounded-xl w-[400px] relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-slate-400"
        >
          ✕
        </button>

        {children}
      </div>
    </div>
  );
}
