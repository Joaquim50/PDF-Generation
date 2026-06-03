import { useEffect, useState } from "react";

export default function Header({ user, onLogout }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onClick = () => setOpen(false);
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  return (
    <header className="header-shell">
      <div className="search-shell">
        <span className="search-icon">⌕</span>
        <input placeholder="Search..." />
      </div>

      <div className="user-area" onClick={(e) => e.stopPropagation()}>
        <button className="user-trigger" onClick={() => setOpen((v) => !v)}>
          <span className="avatar-lg">{(user?.fullName || "U").slice(0, 1).toUpperCase()}</span>
          <span>
            <strong>{user?.fullName || "User"}</strong>
            <small>{user?.role || "Staff"}</small>
          </span>
        </button>

        {open && (
          <div className="user-menu">
            <button onClick={onLogout}>Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}
