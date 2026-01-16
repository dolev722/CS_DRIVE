import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FileItem from './FileItem';
import Breadcrumbs from './Breadcrumbs';
import ContextMenu from './ContextMenu';
import ShareDialog from './ShareDialog';
import NewFolderDialog from './NewFolderDialog';
import UploadDialog from './UploadDialog';
import './FileBrowser.css';

const FileBrowser = ({ folderId = null }) => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [breadcrumbPath, setBreadcrumbPath] = useState([]);

  // Fetch files
  useEffect(() => {
    fetchFiles();
  }, [folderId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const url = folderId 
        ? `/api/files/${folderId}` 
        : '/api/files';
      
      const response = await fetch(`http://localhost:3000${url}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      let data;
      if (folderId) {
        // If we're fetching a specific folder, we need to get its children
        const folderData = await response.json();
        // Fetch all files to find children of this folder
        const allFilesResponse = await fetch('http://localhost:3000/api/files', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id
          }
        });
        const allFiles = await allFilesResponse.json();
        data = allFiles.filter(f => f.parentId === folderId);
        
        // Build breadcrumb path
        await buildBreadcrumbPath(folderId, allFiles);
      } else {
        data = await response.json();
        setBreadcrumbPath([]);
      }

      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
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

  const handleContextMenu = (e, file) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      file
    });
    setSelectedFile(file);
  };

  const closeContextMenu = () => {
    setContextMenu(null);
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
    if (!window.confirm(`Are you sure you want to delete "${selectedFile.name}"?`)) {
      return;
    }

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

      await fetchFiles();
      closeContextMenu();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleMove = async (targetFolderId) => {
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
      closeContextMenu();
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
      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({
          name: folderName,
          type: 'folder',
          parentId: folderId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create folder');
      }

      await fetchFiles();
      setShowNewFolderDialog(false);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleUploadFile = async (fileName, content) => {
    try {
      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        },
        body: JSON.stringify({
          name: fileName,
          type: 'file',
          content: content,
          parentId: folderId
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server returned ${response.status}`);
      }

      await fetchFiles();
      setShowUploadDialog(false);
    } catch (err) {
      console.error('Upload error:', err);
      alert(`Error: ${err.message}`);
    }
  };

  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      navigate('/');
    } else {
      navigate(`/files/${breadcrumbPath[index].id}`);
    }
  };

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClick = () => closeContextMenu();
    if (contextMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [contextMenu]);

  if (loading) {
    return <div className="file-browser-loading">Loading files...</div>;
  }

  if (error) {
    return <div className="file-browser-error">Error: {error}</div>;
  }

  return (
    <div className="file-browser">
      {/* Toolbar */}
      <div className="file-browser-toolbar">
        <button 
          className="btn btn-primary"
          onClick={() => setShowNewFolderDialog(true)}
        >
          <span className="icon">📁</span> New Folder
        </button>
        <button 
          className="btn btn-primary"
          onClick={() => setShowUploadDialog(true)}
        >
          <span className="icon">📤</span> Upload File
        </button>
      </div>

      {/* Breadcrumbs */}
      <Breadcrumbs 
        path={breadcrumbPath}
        onNavigate={handleBreadcrumbClick}
      />

      {/* Files Grid */}
      <div className="files-grid">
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

      {/* Context Menu */}
      {contextMenu && (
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

      {/* Share Dialog */}
      {showShareDialog && (
        <ShareDialog
          file={selectedFile}
          onClose={() => setShowShareDialog(false)}
        />
      )}

      {/* New Folder Dialog */}
      {showNewFolderDialog && (
        <NewFolderDialog
          onSubmit={handleCreateFolder}
          onClose={() => setShowNewFolderDialog(false)}
        />
      )}

      {/* Upload Dialog */}
      {showUploadDialog && (
        <UploadDialog
          onSubmit={handleUploadFile}
          onClose={() => setShowUploadDialog(false)}
        />
      )}
    </div>
  );
};

export default FileBrowser;
