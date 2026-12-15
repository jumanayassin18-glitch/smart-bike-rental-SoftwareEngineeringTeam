import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login', { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  const navClass = ({ isActive }) =>
    isActive ? 'navbar-link navbar-link-active' : 'navbar-link';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={isAuthenticated ? (isAdmin ? '/admin/stats' : '/stations') : '/login'}
          className="navbar-brand"
          onClick={closeMenu}
        >
          <span className="navbar-logo" aria-hidden="true">
            SB
          </span>
          <span className="navbar-title">Smart Bike Rental</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className={`navbar-nav ${menuOpen ? 'navbar-nav-open' : ''}`}>
          {!isAuthenticated ? (
            <>
              <NavLink to="/login" className={navClass} onClick={closeMenu}>
                Login
              </NavLink>
              <NavLink to="/register" className={navClass} onClick={closeMenu}>
                Register
              </NavLink>
            </>
          ) : isAdmin ? (
            <>
              <NavLink to="/admin/stats" className={navClass} onClick={closeMenu}>
                Stats
              </NavLink>
              <NavLink to="/admin/stations" className={navClass} onClick={closeMenu}>
                Stations
              </NavLink>
              <NavLink to="/admin/bikes" className={navClass} onClick={closeMenu}>
                Bikes
              </NavLink>
              <NavLink to="/admin/reports" className={navClass} onClick={closeMenu}>
                Reports
              </NavLink>
              <div className="navbar-user">
                <span className="navbar-role-badge">Admin</span>
                <button type="button" className="btn btn-danger navbar-logout" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/stations" className={navClass} onClick={closeMenu}>
                Stations
              </NavLink>
              <NavLink to="/bikes" className={navClass} onClick={closeMenu}>
                Bikes
              </NavLink>
              <NavLink to="/ride" className={navClass} onClick={closeMenu}>
                Active Ride
              </NavLink>
              <NavLink to="/history" className={navClass} onClick={closeMenu}>
                History
              </NavLink>
              <NavLink to="/profile" className={navClass} onClick={closeMenu}>
                Profile
              </NavLink>
              <NavLink to="/report" className={navClass} onClick={closeMenu}>
                Report
              </NavLink>
              <div className="navbar-user">
                <span className="navbar-role-badge">
                  {user?.full_name || user?.role || 'Rider'}
                </span>
                <button type="button" className="btn btn-danger navbar-logout" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

