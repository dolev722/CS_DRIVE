import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FileItem from './FileItem';
import Breadcrumbs from './Breadcrumbs';
import ContextMenu from './ContextMenu';
import ShareDialog from './ShareDialog';
import NewFolderDialog from './NewFolderDialog';
import UploadDialog from './UploadDialog';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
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
  const [notification, setNotification] = useState(null);

  // Fetch files
  useEffect(() => {
    fetchFiles();
  }, [folderId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Always fetch all files from the server
      const response = await fetch('http://localhost:3000/api/files', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      const allFiles = await response.json();
      console.log('All files from server:', allFiles);
      console.log('Current folderId for filtering:', folderId);
      
      let data;
      if (folderId) {
        // Filter to show only children of current folder
        data = allFiles.filter(f => {
          console.log(`Comparing file ${f.name}: parentId="${f.parentId}" with folderId="${folderId}"`);
          return f.parentId === folderId;
        });
        console.log('Filtered files for folder:', data);
        
        // Build breadcrumb path
        await buildBreadcrumbPath(folderId, allFiles);
      } else {
        // Show only root files (parentId is null or undefined)
        data = allFiles.filter(f => f.parentId === null || f.parentId === undefined);
        console.log('Root files:', data);
        setBreadcrumbPath([]);
      }

      setFiles(Array.isArray(data) ? data : []);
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
