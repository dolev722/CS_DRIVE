import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Context menu specifically for shared files (write permission only)
// Only shows: Rename and Edit (Edit disabled for non-text files)
const SharedFileContextMenu = ({ x, y, file, onRename, onClose }) => {
  const navigate = useNavigate();
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(file.name);

  // Check if file is editable (text file)
  const fileExtension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  const textExtensions = ['txt', 'md', 'json', 'js', 'jsx', 'html', 'css', 'xml', 'csv', 'log', 'conf', 'ini'];
  const isTextFile = textExtensions.includes(fileExtension);

  const handleRename = () => {
    if (newName.trim() && newName !== file.name) {
      onRename(newName.trim());
    }
    setIsRenaming(false);
    onClose();
  };

  const handleEdit = () => {
    navigate(`/files/${file.id}?edit=true`);
    onClose();
  };

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 999
        }}
        onClick={onClose}
      />
      <div
        className="context-menu"
        style={{
          position: 'fixed',
          top: y,
          left: x,
          backgroundColor: 'white',
          border: '1px solid #ccc',
          borderRadius: '4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          zIndex: 1000,
          minWidth: '180px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {!isRenaming ? (
          <>
            <div
              className="context-menu-item"
              onClick={() => setIsRenaming(true)}
              style={{
                padding: '10px 15px',
                cursor: 'pointer',
                borderBottom: '1px solid #f0f0f0'
              }}
            >
              <span style={{ marginRight: '10px' }}>✏️</span>
              Rename
            </div>
            <div
              className="context-menu-item"
              onClick={isTextFile ? handleEdit : null}
              style={{
                padding: '10px 15px',
                cursor: isTextFile ? 'pointer' : 'not-allowed',
                color: isTextFile ? '#000' : '#999',
                opacity: isTextFile ? 1 : 0.5
              }}
              title={isTextFile ? 'Open file for editing' : 'Only text files can be edited'}
            >
              <span style={{ marginRight: '10px' }}>📝</span>
              Edit {!isTextFile && '(Text files only)'}
            </div>
          </>
        ) : (
          <div style={{ padding: '10px' }}>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') {
                  setIsRenaming(false);
                  setNewName(file.name);
                }
              }}
              autoFocus
              style={{
                width: '100%',
                padding: '5px',
                marginBottom: '5px',
                border: '1px solid #ccc',
                borderRadius: '3px'
              }}
            />
            <div style={{ display: 'flex', gap: '5px' }}>
              <button
                onClick={handleRename}
                style={{
                  flex: 1,
                  padding: '5px',
                  backgroundColor: '#1a73e8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                OK
              </button>
              <button
                onClick={() => {
                  setIsRenaming(false);
                  setNewName(file.name);
                }}
                style={{
                  flex: 1,
                  padding: '5px',
                  backgroundColor: '#f1f3f4',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SharedFileContextMenu;
