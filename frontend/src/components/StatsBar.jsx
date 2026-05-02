export default function StatsBar({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;

  if (total === 0) return null;

  return (
    <div className="stats-bar">
      <span>{total} total</span>
      <span className="dot">·</span>
      <span>{completed} completed</span>
      <span className="dot">·</span>
      <span>{remaining} remaining</span>
    </div>
  );
}
