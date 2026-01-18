import React from 'react';
import { NavLink } from 'react-router-dom';
import NewButton from './NewButton';
import './Layout.css';

// sidenav - navigation links for main sections
const SideNav = () => {
  return (
    <aside className="sidenav">
      {/* New Button */}
      <div className="sidenav-new-section">
        <NewButton />
      </div>

      <nav className="sidenav-menu">
        {/* my drive link */}
        <NavLink 
          to="/" 
          className={({ isActive }) => `sidenav-link ${isActive ? 'active' : ''}`}
          end
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-text">my drive</span>
        </NavLink>

        {/* shared with me link */}
        <NavLink 
          to="/shared" 
          className={({ isActive }) => `sidenav-link ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon">👥</span>
          <span className="nav-text">shared with me</span>
        </NavLink>

        {/* trash link */}
        <NavLink 
          to="/trash" 
          className={({ isActive }) => `sidenav-link ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon">🗑️</span>
          <span className="nav-text">trash</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default SideNav;
