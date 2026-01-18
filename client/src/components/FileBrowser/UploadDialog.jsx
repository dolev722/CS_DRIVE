import React, { useState } from 'react';

const UploadDialog = ({ onSubmit, onClose }) => {
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      
      // Read file content - use DataURL for images, text for text files
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target.result);
      };
      
      // Check if it's an image file
      if (file.type.startsWith('image/')) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (fileName.trim() && fileContent) {
      onSubmit(fileName.trim(), fileContent);
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog dialog-small" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Upload File</h2>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="dialog-body">
            <div className="upload-area">
              <input
                type="file"
                id="file-input"
                onChange={handleFileSelect}
                className="file-input"
              />
              <label htmlFor="file-input" className="file-label">
                {selectedFile ? (
                  <>
                    <span className="icon">📄</span>
                    <span>{selectedFile.name}</span>
                    <span className="file-size">
                      {(selectedFile.size / 1024).toFixed(2)} KB
                    </span>
                  </>
                ) : (
                  <>
                    <span className="icon">📤</span>
                    <span>Click to select a file</span>
                  </>
                )}
              </label>
            </div>
            
            {selectedFile && (
              <div className="form-group">
                <label>File name:</label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="form-input"
                />
              </div>
            )}
          </div>

          <div className="dialog-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={!fileName.trim() || !fileContent}
            >
              Upload
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadDialog;
