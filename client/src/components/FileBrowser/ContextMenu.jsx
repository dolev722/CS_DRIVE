import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ContextMenu = ({ x, y, file, onRename, onDelete, onMove, onShare, onClose }) => {
  const navigate = useNavigate();
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(file.name);
  
  // Check if file is editable text file
  const fileExtension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  const textExtensions = ['txt', 'md', 'json', 'js', 'jsx', 'html', 'css', 'xml', 'csv', 'log', 'conf', 'ini'];
  const isTextFile = file.type === 'file' && textExtensions.includes(fileExtension);

  const handleRenameSubmit = () => {
    if (newName.trim() && newName !== file.name) {
      onRename(newName.trim());
    }
    setIsRenaming(false);
  };

  const handleRenameKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      setIsRenaming(false);
      setNewName(file.name);
    }
  };

  return (
    <div 
      className="context-menu" 
      style={{ top: y, left: x }}
      onClick={(e) => e.stopPropagation()}
    >
      {isRenaming ? (
        <div className="context-menu-rename">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={handleRenameKeyDown}
            onBlur={handleRenameSubmit}
            autoFocus
          />
        </div>
      ) : (
        <>
          <div 
            className="context-menu-item"
            onClick={() => setIsRenaming(true)}
          >
            <span className="icon">✏️</span> Rename
          </div>
          {isTextFile && (
            <div 
              className="context-menu-item"
              onClick={() => {
                navigate(`/files/${file.id}?edit=true`);
                onClose();
              }}
            >
              <span className="icon">📝</span> Edit
            </div>
          )}
          <div 
            className="context-menu-item"
            onClick={() => {
              // For now, just prompt for folder ID - in real app would show folder picker
              const targetId = prompt('Enter target folder ID (or leave empty for root):');
              onMove(targetId || null);
            }}
          >
            <span className="icon">📁</span> Move
          </div>
          <div 
            className="context-menu-item"
            onClick={onShare}
          >
            <span className="icon">👥</span> Share
          </div>
          <div className="context-menu-divider"></div>
          <div 
            className="context-menu-item danger"
            onClick={onDelete}
          >
            <span className="icon">🗑️</span> Delete
          </div>
        </>
      )}
    </div>
  );
};

export default ContextMenu;
