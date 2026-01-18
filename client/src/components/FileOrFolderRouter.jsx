import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FileViewer from '../pages/FileViewer';
import FolderView from '../pages/FolderView';

// Router component that determines whether to show file viewer or folder browser
const FileOrFolderRouter = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [fileType, setFileType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkFileType = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/files/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-User-Id': user.id
          }
        });

        if (response.ok) {
          const data = await response.json();
          setFileType(data.type);
        }
      } catch (err) {
        console.error('Failed to check file type:', err);
      } finally {
        setLoading(false);
      }
    };

    checkFileType();
  }, [id, token, user]);

  if (loading) {
    return <div className="page-container">Loading...</div>;
  }

  // If it's a folder, show folder browser
  if (fileType === 'folder') {
    return <FolderView />;
  }

  // Otherwise show file viewer
  return <FileViewer />;
};

export default FileOrFolderRouter;
