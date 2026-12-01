import { Droplet, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-badge">
            <Droplet size={18} />
          </span>
          <span>Sweety</span>
        </div>

        {user && (
          <div className="nav-user">
            <span className="user-chip">
              <User size={14} />
              <span>{user.name}</span>
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={logout}
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
