import React from 'react';

const FileItem = ({ file, onClick, onContextMenu }) => {
  const getFileIcon = () => {
    if (file.type === 'folder') {
      return '📁';
    }
    
    // Determine file type by extension
    const ext = file.name.split('.').pop().toLowerCase();
    const iconMap = {
      'txt': '📄',
      'pdf': '📕',
      'doc': '📘',
      'docx': '📘',
      'xls': '📗',
      'xlsx': '📗',
      'ppt': '📙',
      'pptx': '📙',
      'jpg': '🖼️',
      'jpeg': '🖼️',
      'png': '🖼️',
      'gif': '🖼️',
      'mp4': '🎬',
      'mp3': '🎵',
      'zip': '📦',
      'rar': '📦'
    };
    
    return iconMap[ext] || '📄';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  const formatSize = (size) => {
    if (!size || file.type === 'folder') return '';
    
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  return (
    <div 
      className="file-item"
      onClick={onClick}
      onContextMenu={onContextMenu}
      title={file.name}
    >
      <div className="file-icon">
        {getFileIcon()}
      </div>
      <div className="file-info">
        <div className="file-name">{file.name}</div>
        <div className="file-meta">
          {file.type === 'folder' ? (
            <span className="file-type">Folder</span>
          ) : (
            <>
              <span className="file-size">{formatSize(file.size)}</span>
              {file.modifiedAt && (
                <span className="file-date">{formatDate(file.modifiedAt)}</span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileItem;
