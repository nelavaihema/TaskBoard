import { Search } from 'lucide-react';
export default function TaskSearch({ value, onChange }) {
  return (
    <label className="search">
      <Search size={18} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search tasks..."
        aria-label="Search tasks"
      />
    </label>
  );
}
