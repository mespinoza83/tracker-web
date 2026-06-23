import { Search } from "lucide-react";

interface CatalogFiltersProps {
  itemLabel: string;
  search: string;
  statusFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
}

export default function CatalogFilters({
  itemLabel,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
}: CatalogFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 mb-4 md:grid-cols-[1fr_220px]">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          type="text"
          placeholder={`Buscar ${itemLabel.toLowerCase()}...`}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full p-3 pl-10 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
        />
      </div>

      <select
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value)}
        className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
      >
        <option value="all">Todos</option>
        <option value="active">Activos</option>
        <option value="inactive">Inactivos</option>
      </select>
    </div>
  );
}
