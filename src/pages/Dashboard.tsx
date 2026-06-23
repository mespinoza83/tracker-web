import AppLayout from "../layouts/AppLayout";

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <h1 className="text-2xl font-bold text-cyan-400">Dashboard</h1>

        <p className="text-slate-400 mt-2">Bienvenido al sistema Tracker Web</p>
      </div>
    </AppLayout>
  );
}
