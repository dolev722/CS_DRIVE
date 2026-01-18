import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import UserAvatar from '../UserAvatar/UserAvatar';

const ShareDialog = ({ file, onClose }) => {
  const { token, user } = useAuth();
  const [permissions, setPermissions] = useState([]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newPermission, setNewPermission] = useState('read');
  const [loading, setLoading] = useState(true);
  const [shareError, setShareError] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, permId: null });

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${file.id}/permissions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Fetch user details for each permission
        const permissionsWithUsers = await Promise.all(
          data.map(async (perm) => {
            try {
              const userResponse = await fetch(`http://localhost:3000/api/users/${perm.userId}`, {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'X-User-Id': user.id
                }
              });
              
              if (userResponse.ok) {
                const userData = await userResponse.json();
                return { ...perm, userDetails: userData };
              }
            } catch (err) {
              console.error('Failed to fetch user details:', err);
            }
            return perm;
          })
        );
        
        setPermissions(permissionsWithUsers);
      }
    } catch (err) {
      console.error('Failed to fetch permissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPermission = async (e) => {
    e.preventDefault();
    setShareError('');
    
    if (!newUserEmail.trim()) {
      setShareError('Please enter a user email');
      return;
    }

    try {
      // First, look up the user by email
      const userResponse = await fetch(`http://localhost:3000/api/users?email=${encodeURIComponent(newUserEmail.trim())}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!userResponse.ok) {
        setShareError('User not found with that email');
        return;
      }

      const userData = await userResponse.json();
      const targetUserId = userData.id;

      // Prevent sharing file to yourself
      if (targetUserId === user.id) {
        setShareError('You cannot share a file with yourself');
        return;
      }

      // Now add the permission using the userId
      const response = await fetch(`http://localhost:3000/api/files/${file.id}/permissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({
          userId: targetUserId,
          permission: newPermission
        })
      });

      if (!response.ok) {
        const error = await response.json();
        setShareError(error.error || 'Failed to add permission');
        return;
      }

      setNewUserEmail('');
      setNewPermission('read');
      setShareError('');
      await fetchPermissions();
    } catch (err) {
      setShareError(err.message);
    }
  };

  const handleUpdatePermission = async (permId, newLevel) => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${file.id}/permissions/${permId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({ permission: newLevel })
      });

      if (!response.ok) {
        throw new Error('Failed to update permission');
      }

      await fetchPermissions();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeletePermission = async (permId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${file.id}/permissions/${permId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete permission');
      }

      await fetchPermissions();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Share "{file.name}"</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <div className="dialog-body">
          {/* Add new permission */}
          <div style={{ marginBottom: '24px' }}>
            <form onSubmit={handleAddPermission} className="share-form">
              <input
                type="email"
                placeholder="Enter user's email"
                value={newUserEmail}
                onChange={(e) => {
                  setNewUserEmail(e.target.value);
                  setShareError('');
                }}
                className={`form-input ${shareError ? 'error' : ''}`}
              />
              <select
                value={newPermission}
                onChange={(e) => setNewPermission(e.target.value)}
                className="form-select"
              >
                <option value="read">Can view</option>
                <option value="write">Can edit</option>
              </select>
              <button type="submit" className="btn btn-primary">
                Share
              </button>
            </form>
            {shareError && (
              <div style={{ color: '#d93025', fontSize: '12px', marginTop: '8px' }}>
                {shareError}
              </div>
            )}
          </div>

          {/* Existing permissions */}
          <div className="permissions-list">
            <h3>People with access</h3>
            
            {/* Owner */}
            <div className="permission-item">
              <div className="permission-user">
                <UserAvatar user={user} size={40} />
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '500', color: '#202124' }}>
                    {user.name || user.email.split('@')[0]} (You)
                  </div>
                  <div style={{ fontSize: '13px', color: '#5f6368', marginTop: '2px' }}>
                    {user.email} • Owner
                  </div>
                </div>
              </div>
            </div>

            {/* Shared users */}
            {loading ? (
              <div className="loading-text">Loading...</div>
            ) : permissions.length === 0 ? (
              <div className="empty-text">Not shared with anyone yet</div>
            ) : (
              permissions.map((perm) => (
                <div key={perm.id} className="permission-item">
                    <div className="permission-user">
                      <UserAvatar user={perm.userDetails} size={40} />
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#202124' }}>
                          {perm.userDetails?.name || perm.userDetails?.email?.split('@')[0] || perm.userId}
                        </div>
                        <div style={{ fontSize: '13px', color: '#5f6368', marginTop: '2px' }}>
                          {perm.userDetails?.email || ''}
                        </div>
                      </div>
                  </div>
                  <div className="permission-actions">
                    <select
                      value={perm.permission}
                      onChange={(e) => handleUpdatePermission(perm.id, e.target.value)}
                      className="form-select-small"
                    >
                      <option value="read">Can view</option>
                      <option value="write">Can edit</option>
                    </select>
                    <button
                      onClick={() => setConfirmDialog({ isOpen: true, permId: perm.id })}
                      className="btn-icon"
                      title="Remove access"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="dialog-footer">
          <button onClick={onClose} className="btn btn-secondary">
            Done
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, permId: null })}
        onConfirm={() => handleDeletePermission(confirmDialog.permId)}
        title="Remove Access"
        message="Are you sure you want to remove this user's access to this file?"
        confirmText="Remove"
        cancelText="Cancel"
        isDangerous={true}
      />
    </div>
  );
};

export default ShareDialog;
