import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const MoveDialog = ({ file, onClose, onMove }) => {
  const { token, user } = useAuth();
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());

  useEffect(() => {
    fetchFolders();
  }, []);

  const fetchFolders = async () => {
    try {
      setLoading(true);
      
      // Fetch all owned files (only need folders)
      const response = await fetch('http://localhost:3000/api/files', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch folders');
      }

      const allFiles = await response.json();
      // Filter to only folders owned by the user
      const userFolders = allFiles.filter(f => f.type === 'folder' && f.ownerId === user.id);
      setFolders(userFolders);
    } catch (err) {
      console.error('Failed to fetch folders:', err);
      alert('Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  // Build folder hierarchy
  const buildFolderTree = () => {
    // Get root folders (no parent)
    const rootFolders = folders.filter(f => !f.parentId);
    return rootFolders;
  };

  // Get children of a folder
  const getChildFolders = (folderId) => {
    return folders.filter(f => f.parentId === folderId);
  };

  // Check if a folder is a descendant of the file being moved (prevent moving into itself or its children)
  const isDescendant = (potentialDescendantId, ancestorId) => {
    if (potentialDescendantId === ancestorId) return true;
    
    const folder = folders.find(f => f.id === potentialDescendantId);
    if (!folder || !folder.parentId) return false;
    
    return isDescendant(folder.parentId, ancestorId);
  };

  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleFolderClick = (folderId) => {
    // Don't allow selecting the file itself or its descendants
    if (file.type === 'folder' && isDescendant(folderId, file.id)) {
      return;
    }
    
    setSelectedFolder(folderId);
  };

  const handleMove = () => {
    if (selectedFolder !== null) {
      onMove(selectedFolder);
      onClose();
    }
  };

  const renderFolder = (folder, level = 0) => {
    const isExpanded = expandedFolders.has(folder.id);
    const children = getChildFolders(folder.id);
    const hasChildren = children.length > 0;
    const isDisabled = file.type === 'folder' && isDescendant(folder.id, file.id);
    const isSelected = selectedFolder === folder.id;
    const isCurrent = file.parentId === folder.id;

    return (
      <div key={folder.id}>
        <div
          className={`folder-row ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={() => !isDisabled && handleFolderClick(folder.id)}
        >
          {hasChildren && (
            <span 
              className="folder-toggle"
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(folder.id);
              }}
            >
              {isExpanded ? '▼' : '▶'}
            </span>
          )}
          {!hasChildren && <span className="folder-spacer"></span>}
          <span className="folder-icon">📁</span>
          <span className="folder-name">
            {folder.name}
            {isCurrent && <span className="current-location"> (current location)</span>}
            {isDisabled && file.id === folder.id && <span className="disabled-reason"> (can't move into itself)</span>}
            {isDisabled && file.id !== folder.id && <span className="disabled-reason"> (can't move into its subfolder)</span>}
          </span>
        </div>
        {isExpanded && children.map(child => renderFolder(child, level + 1))}
      </div>
    );
  };

  const rootFolders = buildFolderTree();
  const isRootSelected = selectedFolder === null;
  const isCurrentlyAtRoot = !file.parentId;

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="move-dialog dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Move "{file.name}"</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <div className="dialog-body">
          <p style={{ marginBottom: '16px', color: '#5f6368' }}>
            Select a folder to move this {file.type === 'folder' ? 'folder' : 'file'} to:
          </p>

          {loading ? (
            <div className="loading-text">Loading folders...</div>
          ) : (
            <div className="folder-tree">
              {/* Root option */}
              <div
                className={`folder-row ${isRootSelected ? 'selected' : ''}`}
                style={{ paddingLeft: '12px' }}
                onClick={() => setSelectedFolder(null)}
              >
                <span className="folder-spacer"></span>
                <span className="folder-icon">🏠</span>
                <span className="folder-name">
                  My Drive (Root)
                  {isCurrentlyAtRoot && <span className="current-location"> (current location)</span>}
                </span>
              </div>

              {/* Folder hierarchy */}
              {rootFolders.map(folder => renderFolder(folder, 0))}

              {rootFolders.length === 0 && !loading && (
                <div className="empty-text" style={{ padding: '20px', textAlign: 'center' }}>
                  No folders available. Create a folder first to organize your files.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="dialog-footer">
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button 
            onClick={handleMove} 
            className="btn btn-primary"
            disabled={loading || (selectedFolder === null && isCurrentlyAtRoot)}
          >
            Move here
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveDialog;
