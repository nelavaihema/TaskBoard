const filters = ['All', 'Pending', 'In Progress', 'Completed'];
export default function TaskFilter({ value, onChange }) {
  return (
    <div className="filters">
      {filters.map((filter) => (
        <button
          key={filter}
          className={value === filter ? 'active' : ''}
          onClick={() => onChange(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
