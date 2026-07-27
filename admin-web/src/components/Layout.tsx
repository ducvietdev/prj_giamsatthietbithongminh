import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Tong quan' },
  { to: '/violations', label: 'Vi pham' },
  { to: '/devices', label: 'Thiet bi' },
  { to: '/owners', label: 'Nguoi dung' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">Giam sat thiet bi</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">{user?.email}</div>
          <button className="btn btn-ghost" onClick={logout}>
            Dang xuat
          </button>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
