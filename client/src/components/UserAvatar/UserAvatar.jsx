import React from 'react';
import './UserAvatar.css';

/**
 * UserAvatar component
 * Shows user profile picture if available, otherwise shows initials with random color
 * 
 * @param {Object} user - User object with name and picture properties
 * @param {number} size - Size of avatar in pixels (default: 40)
 * @param {string} className - Additional CSS classes
 */
const UserAvatar = ({ user, size = 40, className = '' }) => {
  if (!user || !user.name) {
    return null;
  }

  // Generate initials from name (first letter of first and last name)
  const getInitials = (name) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Generate consistent color based on user ID or name
  const getAvatarColor = (name) => {
    const colors = [
      '#1a73e8', // Blue
      '#d93025', // Red
      '#188038', // Green
      '#e37400', // Orange
      '#9334e6', // Purple
      '#c5221f', // Dark Red
      '#0b8043', // Dark Green
      '#0d652d', // Forest Green
      '#b31412', // Brick Red
      '#7627bb', // Dark Purple
    ];
    
    // Simple hash function to pick a color
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  const initials = getInitials(user.name);
  const backgroundColor = getAvatarColor(user.name);

  // If user has a profile picture, show it
  if (user.picture) {
    return (
      <div 
        className={`user-avatar ${className}`}
        style={{ width: size, height: size }}
      >
        <img 
          src={user.picture} 
          alt={user.name}
          className="avatar-image"
        />
      </div>
    );
  }

  // Otherwise show initials with colored background
  return (
    <div 
      className={`user-avatar user-avatar-initials ${className}`}
      style={{ 
        width: size, 
        height: size,
        backgroundColor,
        fontSize: size * 0.4
      }}
    >
      {initials}
    </div>
  );
};

export default UserAvatar;
