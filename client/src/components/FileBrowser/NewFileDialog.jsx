import React, { useState } from 'react';

const NewFileDialog = ({ onSubmit, onClose }) => {
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (fileName.trim()) {
      // Pass both name and content
      onSubmit(fileName.trim(), fileContent);
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Create New Text File</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="dialog-body">
            <div className="form-group">
              <label>File name:</label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Enter file name (e.g., notes.txt)"
                className="form-input"
                autoFocus
              />
              <small style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                .txt extension will be added automatically if not provided
              </small>
            </div>

            <div className="form-group">
              <label>Content:</label>
              <textarea
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
                placeholder="Enter file content..."
                className="form-input"
                rows="12"
                style={{ 
                  fontFamily: 'monospace', 
                  fontSize: '14px',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          <div className="dialog-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={!fileName.trim()}
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewFileDialog;
