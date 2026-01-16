import React, { useState } from 'react';

const NewFolderDialog = ({ onSubmit, onClose }) => {
  const [folderName, setFolderName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (folderName.trim()) {
      onSubmit(folderName.trim());
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog dialog-small" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>New Folder</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="dialog-body">
            <input
              type="text"
              placeholder="Folder name"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className="form-input"
              autoFocus
            />
          </div>

          <div className="dialog-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!folderName.trim()}>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewFolderDialog;
