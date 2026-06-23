interface DeleteModalProps {
  user: {
    id: number;
    name: string;
  };
  onConfirm: (id: number) => void;
  onCancel: () => void;
}

export default function DeleteModal({
  user,
  onConfirm,
  onCancel,
}: DeleteModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
      <div className="bg-[#0b1120] p-6 rounded-xl w-[350px] text-center">
        <h2 className="text-lg mb-4">¿Eliminar usuario?</h2>

        <p className="text-slate-400 mb-4">{user.name}</p>

        <div className="flex justify-center gap-3">
          <button onClick={onCancel}>Cancelar</button>

          <button
            onClick={() => onConfirm(user.id)}
            className="bg-red-500 px-4 py-2 rounded"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
