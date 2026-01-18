import React from 'react';
import { useFileActions } from '../../context/FileActionsContext';

const NewItemContextMenu = ({ x, y, onClose }) => {
  const {
    canCreate,
    openNewFileDialog,
    openNewFolderDialog,
    openUploadFileDialog,
    openUploadFolderDialog,
  } = useFileActions();

  const handleAction = (action) => {
    if (canCreate) {
      action();
      onClose();
    }
  };

  return (
    <div
      className="context-menu"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={`context-menu-item ${!canCreate ? 'disabled' : ''}`}
        onClick={() => handleAction(openNewFolderDialog)}
      >
        <span className="context-menu-icon">📁</span>
        <span>New folder</span>
      </div>

      <div className="context-menu-divider" />

      <div
        className={`context-menu-item ${!canCreate ? 'disabled' : ''}`}
        onClick={() => handleAction(openUploadFileDialog)}
      >
        <span className="context-menu-icon">📄</span>
        <span>File upload</span>
      </div>

      <div
        className={`context-menu-item ${!canCreate ? 'disabled' : ''}`}
        onClick={() => handleAction(openUploadFolderDialog)}
      >
        <span className="context-menu-icon">📂</span>
        <span>Folder upload</span>
      </div>

      <div className="context-menu-divider" />

      <div
        className={`context-menu-item ${!canCreate ? 'disabled' : ''}`}
        onClick={() => handleAction(openNewFileDialog)}
      >
        <span className="context-menu-icon">📝</span>
        <span>New text file</span>
      </div>
    </div>
  );
};

export default NewItemContextMenu;
