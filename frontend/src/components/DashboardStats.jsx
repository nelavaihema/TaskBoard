import { CheckCircle2, CircleDashed, ListChecks, Timer } from 'lucide-react';
const items = [
  { key: 'total', label: 'Total tasks', icon: ListChecks, tone: 'ink' },
  { key: 'pending', label: 'Pending', icon: CircleDashed, tone: 'amber' },
  { key: 'progress', label: 'In progress', icon: Timer, tone: 'blue' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'green' },
];
export default function DashboardStats({ counts }) {
  return (
    <div className="stats-grid">
      {items.map(({ key, label, icon: Icon, tone }) => (
        <div className="stat" key={key}>
          <div className={`stat-icon ${tone}`}>
            <Icon size={20} />
          </div>
          <div>
            <p>{label}</p>
            <strong>{counts[key]}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
