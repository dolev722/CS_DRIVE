import React, { useState, useEffect, useRef } from 'react';
import { useFileActions } from '../../context/FileActionsContext';

const NewButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  
  const {
    canCreate,
    openNewFileDialog,
    openNewFolderDialog,
    openUploadFileDialog,
    openUploadFolderDialog,
  } = useFileActions();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleAction = (action) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="new-button-container">
      <button
        ref={buttonRef}
        className="new-button"
        onClick={() => canCreate && setIsOpen(!isOpen)}
        disabled={!canCreate}
        title={canCreate ? 'Create new file or folder' : 'Cannot create items here'}
      >
        <span className="new-button-icon">+</span>
        <span className="new-button-text">New</span>
      </button>

      {isOpen && canCreate && (
        <div ref={dropdownRef} className="new-dropdown">
          <button
            className="new-dropdown-item"
            onClick={() => handleAction(openNewFolderDialog)}
          >
            <span className="dropdown-icon">📁</span>
            <span>New folder</span>
          </button>

          <div className="new-dropdown-divider" />

          <button
            className="new-dropdown-item"
            onClick={() => handleAction(openUploadFileDialog)}
          >
            <span className="dropdown-icon">📄</span>
            <span>File upload</span>
          </button>

          <button
            className="new-dropdown-item"
            onClick={() => handleAction(openUploadFolderDialog)}
          >
            <span className="dropdown-icon">📂</span>
            <span>Folder upload</span>
          </button>

          <div className="new-dropdown-divider" />

          <button
            className="new-dropdown-item"
            onClick={() => handleAction(openNewFileDialog)}
          >
            <span className="dropdown-icon">📝</span>
            <span>New text file</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NewButton;
