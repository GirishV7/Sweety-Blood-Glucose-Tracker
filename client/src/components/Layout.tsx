
import {
  NavLink,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  LogOut,
  CircleUserRound
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

const Layout = () => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true
    });
  };

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="brand">
          <Activity size={28} />
          <span>Sweety</span>
        </div>

        <p className="sidebar-caption">
          WORKSPACE
        </p>

        <nav className="navigation">

          <NavLink to="/dashboard">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/readings">
            <ClipboardList size={20} />
            <span>Readings</span>
          </NavLink>

          <NavLink to="/reports">
            <ChartNoAxesCombined size={20} />
            <span>Reports</span>
          </NavLink>

        </nav>

        <div className="sidebar-bottom">
          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>

      </aside>

      <div className="main-area">

        <header className="topbar">
          <span className="muted">
            Blood Glucose Tracker
          </span>

          <div className="user-profile">
            <CircleUserRound size={24} />
            <span>{user?.name}</span>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default Layout;
