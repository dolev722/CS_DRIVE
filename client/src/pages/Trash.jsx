import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import FileItem from '../components/FileBrowser/FileItem';
import ConfirmDialog from '../components/ConfirmDialog/ConfirmDialog';
import '../components/FileBrowser/FileBrowser.css';

const Trash = () => {
  const { token, user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, file: null });

  useEffect(() => {
    fetchTrashedFiles();
  }, []);

  const fetchTrashedFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('http://localhost:3000/api/files/trash', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch trashed files');
      }

      const data = await response.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (file) => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${file.id}/restore`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to restore file');
      }

      // Refresh list
      await fetchTrashedFiles();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handlePermanentDeleteConfirmed = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/${confirmDialog.file.id}/permanent`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to permanently delete file');
      }

      // Refresh list
      await fetchTrashedFiles();
      setConfirmDialog({ isOpen: false, file: null });
    } catch (err) {
      alert(`Error: ${err.message}`);
      setConfirmDialog({ isOpen: false, file: null });
    }
  };

  const handlePermanentDelete = (file) => {
    setConfirmDialog({ isOpen: true, file });
  };

  if (loading) {
    return (
      <div className="page-container">
        <h1>Trash</h1>
        <p>Loading deleted files...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <h1>Trash</h1>
        <p className="error">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Trash</h1>
      <p className="subtitle">Items in trash will be deleted forever after 30 days</p>
      
      {files.length === 0 ? (
        <div className="empty-state">
          <p>Trash is empty</p>
          <p>Deleted files will appear here</p>
        </div>
      ) : (
        <div className="files-grid">
          {files.map(file => (
            <div key={file.id} className="trash-item-wrapper">
              <FileItem
                file={file}
                onClick={() => {}} // No click action in trash
              />
              <div className="trash-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleRestore(file)}
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  Restore
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => handlePermanentDelete(file)}
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  Delete Forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, file: null })}
        onConfirm={handlePermanentDeleteConfirmed}
        title="Permanently Delete File"
        message={`Are you sure you want to permanently delete "${confirmDialog.file?.name}"? This action cannot be undone!`}
        confirmText="Delete Forever"
        cancelText="Cancel"
        isDangerous={true}
      />
    </div>
  );
};

export default Trash;
