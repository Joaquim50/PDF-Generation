export default function StatCard({ label, value, hint }) {
  return (
    <article className="stat-card">
      <p className="stat-label">{label}</p>
      <h3>{value}</h3>
      {hint && <small>{hint}</small>}
    </article>
  );
}
