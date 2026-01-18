import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useFileActions } from '../../context/FileActionsContext';
import UserAvatar from '../UserAvatar/UserAvatar';
import './Layout.css';

// topnav - handles search, profile, logout, theme toggle
const TopNav = () => {
  const navigate = useNavigate();
  const { user, token, login, logout, switchAccount, linkedAccounts } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showNotification } = useFileActions();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChangePictureDialog, setShowChangePictureDialog] = useState(false);
  const profileMenuRef = useRef(null);
  const fileInputRef = useRef(null);

  // close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileMenu]);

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

  // handle profile picture change
  const handleChangePicture = async (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const response = await fetch(`http://localhost:3000/api/users/${user.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
              'X-User-Id': user.id
            },
            body: JSON.stringify({ picture: reader.result })
          });

          if (response.ok) {
            const updatedUser = await response.json();
            // Update user using login function to keep everything in sync
            login(updatedUser, token);
            showNotification('Profile picture updated successfully');
          } else {
            showNotification('Failed to update profile picture', 'error');
          }
        } catch (error) {
          console.error('Failed to update profile picture:', error);
          showNotification('Error updating profile picture', 'error');
        }
      };
      reader.readAsDataURL(file);
    }
    setShowProfileMenu(false);
  };

  const handleSwitchAccount = (accountId) => {
    if (switchAccount) {
      switchAccount(accountId);
      setShowProfileMenu(false);
    }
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

        {/* user profile with dropdown */}
        {user && (
          <div className="user-profile-container" ref={profileMenuRef}>
            <button 
              className="user-profile-button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              title="Account"
            >
              <UserAvatar user={user} size={32} />
            </button>

            {/* Profile dropdown menu */}
            {showProfileMenu && (
              <div className="profile-dropdown-menu">
                {/* User info section */}
                <div className="profile-menu-header">
                  <UserAvatar user={user} size={48} />
                  <div className="profile-menu-info">
                    <div className="profile-menu-name">{user.name}</div>
                    <div className="profile-menu-email">{user.email}</div>
                  </div>
                </div>

                <div className="profile-menu-divider"></div>

                {/* Change profile picture */}
                <button 
                  className="profile-menu-item"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span className="menu-item-icon">📷</span>
                  <span>Change profile picture</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleChangePicture}
                  style={{ display: 'none' }}
                />

                {/* Add account */}
                <button 
                  className="profile-menu-item"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/login');
                  }}
                >
                  <span className="menu-item-icon">➕</span>
                  <span>Add another account</span>
                </button>

                {/* Linked accounts section */}
                {linkedAccounts && linkedAccounts.length > 0 && (
                  <>
                    <div className="profile-menu-divider"></div>
                    <div className="profile-menu-section-title">Switch account</div>
                    {linkedAccounts.map((account) => (
                      <button
                        key={account.id}
                        className={`profile-menu-item account-item ${account.id === user.id ? 'active' : ''}`}
                        onClick={() => handleSwitchAccount(account.id)}
                      >
                        <UserAvatar user={account} size={24} />
                        <span className="account-name">{account.name || account.email}</span>
                        {account.id === user.id && <span className="account-badge">✓</span>}
                      </button>
                    ))}
                  </>
                )}

                <div className="profile-menu-divider"></div>

                {/* Sign out */}
                <button 
                  className="profile-menu-item"
                  onClick={handleLogout}
                >
                  <span className="menu-item-icon">🚪</span>
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default TopNav;
