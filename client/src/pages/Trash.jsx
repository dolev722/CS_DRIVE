import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal'; // Use the modal you made!

const Trash = () => {
  const [trashItems, setTrashItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // function to get all deleted files
  const getTrashFiles = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/files/trash', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) {
        const data = await res.json();
        setTrashItems(data);
      }
    } catch (e) {
      console.log("trash fetch failed :(", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTrashFiles();
  }, []);

  // function to empty the trash - will be called from modal
  const emptyTrashServer = async () => {
    setIsModalOpen(false);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/files/trash/empty', {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) {
        setTrashItems([]); // clear the list in UI
        alert("Trash is empty now");
      }
    } catch (err) {
      alert("Error emptying trash");
    }
  };

  return (
    <div className="page-container" style={{ padding: '20px' }}>
      <h1>trash</h1>
      <p>deleted files appear here. they will be permanently deleted after 30 days</p>
      
      <button 
        onClick={() => setIsModalOpen(true)}
        disabled={trashItems.length === 0}
        style={{ marginBottom: '20px', cursor: 'pointer', padding: '5px 10px' }}
      >
        🗑️ Empty Trash Forever
      </button>

      <hr />

      {loading && <p>Loading deleted files...</p>}

      {!loading && trashItems.length === 0 && (
        <p style={{ color: 'gray', marginTop: '20px' }}>Your trash is empty. Good job!</p>
      )}

      <div className="trash-list">
        {trashItems.map((file) => (
          <div key={file.id} style={{ padding: '10px', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between' }}>
            <span>{file.name} ({file.type})</span>
            <span style={{ fontSize: '12px', color: 'red' }}>Deleted: {new Date(file.deletedAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        title="Empty Trash?"
        onClose={() => setIsModalOpen(false)}
        onConfirm={emptyTrashServer}
        confirmText="Yes, Delete All"
      >
        <p>This will delete <b>all</b> files in your trash forever. You cannot undo this action!</p>
      </Modal>
    </div>
  );
};

export default Trash;