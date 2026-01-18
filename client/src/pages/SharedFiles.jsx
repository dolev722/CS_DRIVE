import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FileItem from '../components/FileBrowser/FileItem';
import SharedFileContextMenu from '../components/FileBrowser/SharedFileContextMenu';
import { useFileActions } from '../context/FileActionsContext';

const SharedFiles = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const { showNotification } = useFileActions();

  useEffect(() => {
    fetchSharedFiles();
  }, []);

  // Close context menu when clicking anywhere
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const fetchSharedFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('http://localhost:3000/api/files/shared', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch shared files');
      }

      const data = await response.json();
      // Filter to show only root-level shared items (parentId === null)
      // Children will be visible when navigating into shared folders
      const rootLevelFiles = Array.isArray(data) ? data.filter(f => f.parentId === null) : [];
      setFiles(rootLevelFiles);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = (file) => {
    navigate(`/files/${file.id}`);
  };

  const handleContextMenu = (e, file) => {
    e.preventDefault();
    
    // The file object already includes userPermission from the backend
    // Only show context menu if user has write permission
    if (file.userPermission === 'write') {
      setContextMenu({ x: e.pageX, y: e.pageY, file });
    }
  };

  const handleRename = async (newName) => {
    if (!contextMenu) return;
    
    try {
      const response = await fetch(`http://localhost:3000/api/files/${contextMenu.file.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({ name: newName })
      });

      if (response.ok) {
        showNotification('File renamed successfully');
        await fetchSharedFiles(); // Wait for refresh
      } else {
        const errorData = await response.json();
        showNotification(errorData.error || 'Failed to rename file', 'error');
      }
    } catch (err) {
      console.error('Rename error:', err);
      showNotification('Error renaming file', 'error');
    }
    setContextMenu(null);
  };

  if (loading) {
    return (
      <div className="page-container">
        <h1>Shared With Me</h1>
        <p>Loading shared files...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <h1>Shared With Me</h1>
        <p className="error">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Shared With Me</h1>
      <p className="subtitle">Files that others have shared with you</p>
      
      {files.length === 0 ? (
        <div className="empty-state">
          <p>No shared files yet</p>
          <p>When someone shares a file with you, it will appear here</p>
        </div>
      ) : (
        <div className="files-grid">
          {files.map(file => (
            <FileItem
              key={file.id}
              file={file}
              onClick={() => handleFileClick(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
            />
          ))}
        </div>
      )}

      {/* Context menu - Only show for files with write permission */}
      {contextMenu && (
        <SharedFileContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          file={contextMenu.file}
          onRename={handleRename}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
};

export default SharedFiles;
