import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FileItem from '../components/FileBrowser/FileItem';

const SharedFiles = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSharedFiles();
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
      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = (file) => {
    navigate(`/files/${file.id}`);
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
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SharedFiles;
