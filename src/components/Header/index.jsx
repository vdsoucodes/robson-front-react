// Header: the navigation bar on top of every page.
import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faSignOutAlt, faTimes } from '@fortawesome/free-solid-svg-icons';
import { Context } from '../../context/AuthContext';
import './Header.css';

const ADMIN_LINKS = [
  { to: '/', label: 'Overview', exact: true },
  { to: '/commands', label: 'Commands', match: ['/commands', '/command/'] },
  {
    to: '/users', label: 'Users', match: ['/users', '/commands/manage-users'], adminOnly: true,
  },
  { to: '/about', label: 'About' },
];

export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="RobsonBot home">
      <img src="/images/robson-logo.svg" alt="" width="32" height="32" />
      <span className="mono">
        robson.bot
        <span className="blink">_</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const { handleLogout, authenticated, isAdmin } = useContext(Context);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  const isActive = ({ to, exact, match }) => {
    if (exact) return pathname === to;
    return (match || [to]).some((path) => pathname.startsWith(path));
  };

  const logout = (event) => {
    event.preventDefault();
    handleLogout();
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Logo />
        <button
          type="button"
          className="btn btn-ghost menu-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <FontAwesomeIcon icon={open ? faTimes : faBars} />
        </button>
        <nav className={`navbar-menu ${open ? 'open' : ''}`}>
          <div className="navbar-links">
            {authenticated ? (
              ADMIN_LINKS.filter((link) => isAdmin || !link.adminOnly).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  isActive={() => isActive(link)}
                  className="nav-link"
                  activeClassName="active"
                >
                  {link.label}
                </NavLink>
              ))
            ) : (
              <NavLink to="/about" className="nav-link" activeClassName="active">
                About
              </NavLink>
            )}
          </div>
          <div className="navbar-right">
            {authenticated && (
              <span className={`badge ${isAdmin ? 'badge-audio' : ''}`} title="Your role">
                {isAdmin ? 'Admin' : 'Guest'}
              </span>
            )}
            {authenticated ? (
              <button type="button" className="btn btn-ghost" onClick={logout}>
                <FontAwesomeIcon icon={faSignOutAlt} />
                Log out
              </button>
            ) : (
              pathname !== '/login' && (
                <Link to="/login" className="btn btn-primary">Log in</Link>
              )
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
