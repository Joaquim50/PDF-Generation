export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">□</div>
      <h4>{title}</h4>
      <p>{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
