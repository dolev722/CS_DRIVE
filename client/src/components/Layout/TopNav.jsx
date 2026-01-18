import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Layout.css';

// topnav - handles search, profile, logout, theme toggle
const TopNav = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  // handle search submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  // handle logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="topnav">
      {/* logo section */}
      <div className="topnav-logo">
        <span className="logo-icon">📁</span>
        <span className="logo-text">CS Drive</span>
      </div>

      {/* search bar */}
      <form className="topnav-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="search in drive"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-button">
          🔍
        </button>
      </form>

      {/* right side - theme toggle, profile, logout */}
      <div className="topnav-actions">
        {/* theme toggle button */}
        <button 
          onClick={toggleTheme} 
          className="icon-button"
          title={theme === 'light' ? 'switch to dark mode' : 'switch to light mode'}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        {/* user profile */}
        {user && (
          <div className="user-profile">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="profile-image" />
            ) : (
              <div className="profile-placeholder">
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <span className="profile-name">{user.name || user.email}</span>
          </div>
        )}

        {/* logout button */}
        <button onClick={handleLogout} className="logout-button">
          logout
        </button>
      </div>
    </nav>
  );
};

export default TopNav;
