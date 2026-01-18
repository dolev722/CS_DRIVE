import React, { useState, useRef } from 'react';

const UploadFolderDialog = ({ onSubmit, onClose }) => {
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [fileCount, setFileCount] = useState(0);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFolderSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) {
      setSelectedFolder(null);
      setFileCount(0);
      return;
    }

    // Get folder name from the first file's path
    const folderName = files[0].webkitRelativePath.split('/')[0];
    setSelectedFolder(folderName);
    setFileCount(files.length);
    setError('');
  };

  const handleSubmit = async () => {
    if (!fileInputRef.current?.files || fileInputRef.current.files.length === 0) {
      setError('Please select a folder');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const files = Array.from(fileInputRef.current.files);
      await onSubmit(files);
      // Dialog will be closed by context
    } catch (err) {
      setError(err.message || 'Failed to upload folder');
      setIsUploading(false);
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog dialog-small" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Upload Folder</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>

        <div className="dialog-body">
          <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
            <input
              ref={fileInputRef}
              type="file"
              className="file-input"
              webkitdirectory="true"
              directory="true"
              multiple
              onChange={handleFolderSelect}
              disabled={isUploading}
            />
            <div className="file-label">
              <span className="icon">📁</span>
              {selectedFolder ? (
                <>
                  <div style={{ fontSize: '16px', fontWeight: '500', marginTop: '8px' }}>
                    {selectedFolder}
                  </div>
                  <div className="file-size">
                    {fileCount} file{fileCount !== 1 ? 's' : ''} selected
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '16px', fontWeight: '500', marginTop: '8px' }}>
                    Select a folder to upload
                  </div>
                  <div className="file-size">
                    All files and subfolders will be uploaded
                  </div>
                </>
              )}
            </div>
          </div>

          {error && (
            <div style={{ 
              color: 'var(--error-color, #d93025)', 
              fontSize: '12px', 
              marginTop: '12px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {isUploading && (
            <div style={{ 
              textAlign: 'center', 
              marginTop: '12px',
              color: 'var(--text-secondary)',
              fontSize: '14px'
            }}>
              Uploading folder structure... This may take a moment.
            </div>
          )}
        </div>

        <div className="dialog-footer">
          <button 
            onClick={onClose} 
            className="btn btn-secondary"
            disabled={isUploading}
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit} 
            className="btn btn-primary"
            disabled={isUploading || !selectedFolder}
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadFolderDialog;
