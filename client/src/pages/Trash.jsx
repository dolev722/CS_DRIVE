import React from 'react';

// trash page - deleted files
const Trash = () => {
  return (
    <div className="page-container">
      <h1>trash</h1>
      <p>deleted files appear here. they will be permanently deleted after 30 days</p>
      {/* todo: fetch and display trashed files from server */}
    </div>
  );
};

export default Trash;
