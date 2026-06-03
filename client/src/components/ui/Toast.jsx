export default function Toast({ items, remove }) {
  return (
    <div className="toast-stack">
      {items.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <div>
            <strong>{t.type === "error" ? "Error" : "Success"}</strong>
            <p>{t.message}</p>
          </div>
          <button className="icon-circle" onClick={() => remove(t.id)} aria-label="Dismiss toast">✕</button>
        </div>
      ))}
    </div>
  );
}
