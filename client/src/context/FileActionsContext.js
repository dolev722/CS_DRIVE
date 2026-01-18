import React, { createContext, useContext, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const FileActionsContext = createContext();

export const useFileActions = () => {
  const context = useContext(FileActionsContext);
  if (!context) {
    throw new Error('useFileActions must be used within FileActionsProvider');
  }
  return context;
};

export const FileActionsProvider = ({ children }) => {
  const { token, user } = useAuth();
  const location = useLocation();

  // Dialog states
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [showUploadFileDialog, setShowUploadFileDialog] = useState(false);
  const [showUploadFolderDialog, setShowUploadFolderDialog] = useState(false);

  // Determine current location and permissions
  const getLocationContext = useCallback(() => {
    const path = location.pathname;

    // Home or Shared With Me -> create in root
    if (path === '/' || path === '/shared') {
      return {
        targetFolderId: null,
        canCreate: true,
      };
    }

    // Inside a folder
    if (path.startsWith('/files/')) {
      const folderId = path.split('/')[2];
      // For now, assume user can create (we'll check permissions in the component)
      // In a real app, we'd fetch folder details to check permissions
      return {
        targetFolderId: folderId,
        canCreate: true, // Will be refined based on actual folder permissions
      };
    }

    // Trash or other pages
    if (path === '/trash') {
      return {
        targetFolderId: null,
        canCreate: false,
      };
    }

    return {
      targetFolderId: null,
      canCreate: false,
    };
  }, [location.pathname]);

  const locationContext = getLocationContext();

  // Dialog openers
  const openNewFileDialog = useCallback(() => {
    if (locationContext.canCreate) {
      setShowNewFileDialog(true);
    }
  }, [locationContext.canCreate]);

  const openNewFolderDialog = useCallback(() => {
    if (locationContext.canCreate) {
      setShowNewFolderDialog(true);
    }
  }, [locationContext.canCreate]);

  const openUploadFileDialog = useCallback(() => {
    if (locationContext.canCreate) {
      setShowUploadFileDialog(true);
    }
  }, [locationContext.canCreate]);

  const openUploadFolderDialog = useCallback(() => {
    if (locationContext.canCreate) {
      setShowUploadFolderDialog(true);
    }
  }, [locationContext.canCreate]);

  // File/Folder creation handlers
  const handleCreateFile = useCallback(async (fileName, content = '') => {
    try {
      // Ensure .txt extension
      const name = fileName.endsWith('.txt') ? fileName : `${fileName}.txt`;

      const body = {
        name,
        type: 'file',
        content, // Use provided content
      };

      if (locationContext.targetFolderId) {
        body.parentId = locationContext.targetFolderId;
      }

      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create file');
      }

      setShowNewFileDialog(false);
      // Trigger page refresh
      window.location.reload();
      return true;
    } catch (err) {
      console.error('Create file error:', err);
      throw err;
    }
  }, [locationContext.targetFolderId, token, user]);

  const handleCreateFolder = useCallback(async (folderName) => {
    try {
      const body = {
        name: folderName,
        type: 'folder',
      };

      if (locationContext.targetFolderId) {
        body.parentId = locationContext.targetFolderId;
      }

      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create folder');
      }

      setShowNewFolderDialog(false);
      // Trigger page refresh
      window.location.reload();
      return true;
    } catch (err) {
      console.error('Create folder error:', err);
      throw err;
    }
  }, [locationContext.targetFolderId, token, user]);

  const handleUploadFile = useCallback(async (fileName, content) => {
    try {
      const body = {
        name: fileName,
        type: 'file',
        content,
      };

      if (locationContext.targetFolderId) {
        body.parentId = locationContext.targetFolderId;
      }

      const response = await fetch('http://localhost:3000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to upload file');
      }

      setShowUploadFileDialog(false);
      // Trigger page refresh
      window.location.reload();
      return true;
    } catch (err) {
      console.error('Upload file error:', err);
      throw err;
    }
  }, [locationContext.targetFolderId, token, user]);

  const handleUploadFolder = useCallback(async (files) => {
    try {
      // Build folder structure from file paths
      const folderPaths = new Set();
      const filesByPath = [];

      // Extract all unique folder paths
      for (const file of files) {
        const pathParts = file.webkitRelativePath.split('/');
        // Build nested folder paths
        let currentPath = '';
        for (let i = 0; i < pathParts.length - 1; i++) {
          currentPath = currentPath ? `${currentPath}/${pathParts[i]}` : pathParts[i];
          folderPaths.add(currentPath);
        }
        filesByPath.push({
          file,
          folderPath: pathParts.slice(0, -1).join('/'),
          name: pathParts[pathParts.length - 1],
        });
      }

      // Sort folder paths by depth (parents before children)
      const sortedFolders = Array.from(folderPaths).sort((a, b) => {
        return a.split('/').length - b.split('/').length;
      });

      // Map to store created folder IDs
      const folderIdMap = {};

      // Create folders in order
      for (const folderPath of sortedFolders) {
        const pathParts = folderPath.split('/');
        const folderName = pathParts[pathParts.length - 1];
        const parentPath = pathParts.slice(0, -1).join('/');
        const parentId = parentPath ? folderIdMap[parentPath] : locationContext.targetFolderId;

        const body = {
          name: folderName,
          type: 'folder',
        };

        if (parentId) {
          body.parentId = parentId;
        }

        const response = await fetch('http://localhost:3000/api/files', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id,
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          throw new Error(`Failed to create folder: ${folderName}`);
        }

        const result = await response.json();
        folderIdMap[folderPath] = result.id;
      }

      // Upload files to their respective folders
      for (const { file, folderPath, name } of filesByPath) {
        const parentId = folderPath ? folderIdMap[folderPath] : locationContext.targetFolderId;

        // Read file content - use text for text files, DataURL for images
        const content = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;
          
          // Check if it's an image file
          if (file.type.startsWith('image/')) {
            reader.readAsDataURL(file);
          } else {
            reader.readAsText(file);
          }
        });

        const body = {
          name,
          type: 'file',
          content,
        };

        if (parentId) {
          body.parentId = parentId;
        }

        const response = await fetch('http://localhost:3000/api/files', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id,
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          throw new Error(`Failed to upload file: ${name}`);
        }
      }

      setShowUploadFolderDialog(false);
      // Trigger page refresh
      window.location.reload();
      return true;
    } catch (err) {
      console.error('Upload folder error:', err);
      throw err;
    }
  }, [locationContext.targetFolderId, token, user]);

  const value = {
    // Location context
    targetFolderId: locationContext.targetFolderId,
    canCreate: locationContext.canCreate,

    // Dialog states
    showNewFileDialog,
    showNewFolderDialog,
    showUploadFileDialog,
    showUploadFolderDialog,

    // Dialog controls
    openNewFileDialog,
    openNewFolderDialog,
    openUploadFileDialog,
    openUploadFolderDialog,
    closeNewFileDialog: () => setShowNewFileDialog(false),
    closeNewFolderDialog: () => setShowNewFolderDialog(false),
    closeUploadFileDialog: () => setShowUploadFileDialog(false),
    closeUploadFolderDialog: () => setShowUploadFolderDialog(false),

    // Handlers
    handleCreateFile,
    handleCreateFolder,
    handleUploadFile,
    handleUploadFolder,
  };

  return (
    <FileActionsContext.Provider value={value}>
      {children}
    </FileActionsContext.Provider>
  );
};
