import React from 'react';

// shared files page - files others shared with current user
const SharedFiles = () => {
  return (
    <div className="page-container">
      <h1>shared with me</h1>
      <p>files that others have shared with you will appear here</p>
      {/* todo: fetch and display shared files from server */}
    </div>
  );
};

export default SharedFiles;
