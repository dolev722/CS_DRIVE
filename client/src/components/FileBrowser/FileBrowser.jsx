import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FileItem from './FileItem';
import Breadcrumbs from './Breadcrumbs';
import ContextMenu from './ContextMenu';
import SharedFileContextMenu from './SharedFileContextMenu';
import ShareDialog from './ShareDialog';
import MoveDialog from './MoveDialog';
import NewItemContextMenu from './NewItemContextMenu';
import './FileBrowser.css';

const FileBrowser = ({ folderId = null }) => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [newItemContextMenu, setNewItemContextMenu] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showMoveDialog, setShowMoveDialog] = useState(false);
  const [breadcrumbPath, setBreadcrumbPath] = useState([]);
  const [notification, setNotification] = useState(null);

  // Fetch files
  useEffect(() => {
    fetchFiles();
  }, [folderId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch both owned files AND shared files
      const [ownedResponse, sharedResponse] = await Promise.all([
        fetch('http://localhost:3000/api/files', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id
          }
        }),
        fetch('http://localhost:3000/api/files/shared', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id
          }
        })
      ]);

      if (!ownedResponse.ok || !sharedResponse.ok) {
        throw new Error('Failed to fetch files');
      }

      const ownedFiles = await ownedResponse.json();
      const sharedFiles = await sharedResponse.json();
      
      // Combine owned and shared files
      const allFiles = [...ownedFiles, ...sharedFiles];
      
      if (folderId) {
        // Filter to show only children of current folder
        const data = allFiles.filter(f => f.parentId === folderId);
        setFiles(Array.isArray(data) ? data : []);
        await buildBreadcrumbPath(folderId, allFiles);
      } else {
        // Show only root files (parentId is null or undefined)
        const data = allFiles.filter(f => f.parentId === null || f.parentId === undefined);
        setFiles(Array.isArray(data) ? data : []);
        setBreadcrumbPath([]);
      }
    } catch (err) {
      console.error('Fetch files error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const buildBreadcrumbPath = async (currentFolderId, allFiles) => {
    const path = [];
    let current = allFiles.find(f => f.id === currentFolderId);
    
    while (current) {
      path.unshift({ id: current.id, name: current.name });
      current = current.parentId ? allFiles.find(f => f.id === current.parentId) : null;
    }
    
    setBreadcrumbPath(path);
  };

  const handleFileClick = (file) => {
    if (file.type === 'folder') {
      navigate(`/files/${file.id}`);
    } else {
      navigate(`/files/${file.id}`);
    }
  };

  const handleContextMenu = async (e, file) => {
    e.preventDefault();
    // Close new item context menu if open
    setNewItemContextMenu(null);
    
    // Check if user owns the file
    const isOwner = file.ownerId === user.id;
    
    // If not owner, check for permissions
    // First check if file already has userPermission (from /api/files/shared)
    let userPermission = file.userPermission || null;
    
    // If no permission info yet, fetch it
    if (!isOwner && !userPermission) {
      try {
        const permRes = await fetch(`http://localhost:3000/api/files/${file.id}/permissions`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id
          }
        });
        
        if (permRes.ok) {
          const perms = await permRes.json();
          const userPerm = perms.find(p => p.userId === user.id);
          if (userPerm) {
            userPermission = userPerm.permission; // 'read' or 'write'
          }
        }
      } catch (err) {
        console.log("Could not fetch permissions", err);
      }
    }
    
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      file,
      isOwner,
      userPermission
    });
    setSelectedFile(file);
  };

  const handleEmptySpaceContextMenu = (e) => {
    // Only show if not clicking on a file
    if (e.target.closest('.file-item')) {
      return;
    }
    e.preventDefault();
    // Close file context menu if open
    setContextMenu(null);
    setNewItemContextMenu({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  const closeNewItemContextMenu = () => {
    setNewItemContextMenu(null);
  };

  const handleRename = async (newName) => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${selectedFile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({ name: newName })
      });

      if (!response.ok) {
        throw new Error('Failed to rename');
      }

      await fetchFiles();
      closeContextMenu();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDelete = async () => {
    const fileName = selectedFile.name;
    try {
      const response = await fetch(`http://localhost:3000/api/files/${selectedFile.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete');
      }

      // Show notification banner
      setNotification(`"${fileName}" moved to trash`);
      setTimeout(() => setNotification(null), 3000);

      await fetchFiles();
      closeContextMenu();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleMove = async (targetFolderId) => {
    if (targetFolderId === undefined) {
      // Just open the dialog
      setShowMoveDialog(true);
      closeContextMenu();
      return;
    }

    // Actually perform the move
    try {
      const response = await fetch(`http://localhost:3000/api/files/${selectedFile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({ parentId: targetFolderId })
      });

      if (!response.ok) {
        throw new Error('Failed to move');
      }

      await fetchFiles();
      setShowMoveDialog(false);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleShare = () => {
    setShowShareDialog(true);
    closeContextMenu();
  };

  const handleCreateFolder = async (folderName) => {
    try {
      const body = {
        name: folderName,
        type: 'folder'
      };
      
      // Only include parentId if we're inside a folder (not at root)
      if (folderId) {
        body.parentId = folderId;
      }
      
      console.log('Creating folder with body:', body);
      console.log('Current folderId:', folderId);
      
      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Create folder error:', response.status, errorData);
        throw new Error(errorData.error || `Failed to create folder (${response.status})`);
      }

      console.log('Folder created successfully');
      await fetchFiles();
      setShowNewFolderDialog(false);
    } catch (err) {
      console.error('Create folder exception:', err);
      alert(`Error creating folder: ${err.message}`);
    }
  };

  const handleUploadFile = async (fileName, content) => {
    try {
      const body = {
        name: fileName,
        type: 'file',
        content: content
      };
      
      // Only include parentId if we're inside a folder (not at root)
      if (folderId) {
        body.parentId = folderId;
      }
      
      console.log('Uploading file with body (content truncated):', { ...body, content: content?.substring(0, 50) + '...' });
      console.log('Current folderId:', folderId);
      
      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Upload file error:', response.status, errorData);
        throw new Error(errorData.error || `Server returned ${response.status}`);
      }

      console.log('File uploaded successfully');
      await fetchFiles();
      setShowUploadDialog(false);
    } catch (err) {
      console.error('Upload exception:', err);
      alert(`Error uploading file: ${err.message}`);
    }
  };

  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      navigate('/');
    } else {
      navigate(`/files/${breadcrumbPath[index].id}`);
    }
  };

  // Close context menus when clicking outside
  useEffect(() => {
    const handleClick = () => {
      closeContextMenu();
      closeNewItemContextMenu();
    };
    if (contextMenu || newItemContextMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [contextMenu, newItemContextMenu]);

  if (loading) {
    return <div className="file-browser-loading">Loading files...</div>;
  }

  if (error) {
    return <div className="file-browser-error">Error: {error}</div>;
  }

  return (
    <div className="file-browser">
      {/* Breadcrumbs */}
      <Breadcrumbs 
        path={breadcrumbPath}
        onNavigate={handleBreadcrumbClick}
      />

      {/* Files Grid */}
      <div 
        className="files-grid"
        onContextMenu={handleEmptySpaceContextMenu}
      >
        {files.length === 0 ? (
          <div className="empty-state">
            <p>No files or folders yet</p>
            <p>Create a folder or upload a file to get started</p>
          </div>
        ) : (
          files.map(file => (
            <FileItem
              key={file.id}
              file={file}
              onClick={() => handleFileClick(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
            />
          ))
        )}
      </div>

      {/* File Context Menu - Show SharedFileContextMenu for files user doesn't own */}
      {contextMenu && contextMenu.isOwner && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          file={contextMenu.file}
          onRename={handleRename}
          onDelete={handleDelete}
          onMove={handleMove}
          onShare={handleShare}
          onClose={closeContextMenu}
        />
      )}
      
      {/* Shared File Context Menu - Only for files with write permission */}
      {contextMenu && !contextMenu.isOwner && contextMenu.userPermission === 'write' && (
        <SharedFileContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          file={contextMenu.file}
          onRename={handleRename}
          onClose={closeContextMenu}
        />
      )}

      {/* New Item Context Menu */}
      {newItemContextMenu && (
        <NewItemContextMenu
          x={newItemContextMenu.x}
          y={newItemContextMenu.y}
          onClose={closeNewItemContextMenu}
        />
      )}

      {/* Share Dialog */}
      {showShareDialog && (
        <ShareDialog
          file={selectedFile}
          onClose={() => setShowShareDialog(false)}
        />
      )}

      {/* Move Dialog */}
      {showMoveDialog && selectedFile && (
        <MoveDialog
          file={selectedFile}
          onClose={() => setShowMoveDialog(false)}
          onMove={handleMove}
        />
      )}

      {/* Notification Banner */}
      {notification && (
        <div className="notification-banner">
          {notification}
        </div>
      )}
    </div>
  );
};

export default FileBrowser;
