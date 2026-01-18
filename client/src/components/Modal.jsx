import React from 'react';

// SCRUM-126: Reusable Modal for deletes, shares etc.
// i made it simple so we can use it everywhere
const Modal = ({ isOpen, title, children, onClose, onConfirm, confirmText = "Confirm" }) => {
  
  // if modal is closed, dont show anything
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{
        background: 'white', padding: '25px', borderRadius: '8px',
        width: '400px', boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
      }}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        
        <div style={{ margin: '20px 0' }}>
          {children} {/* this is where the message goes */}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button 
            onClick={onClose}
            style={{ padding: '8px 15px', cursor: 'pointer', border: 'none', background: '#eee' }}
          >
            Cancel
          </button>
          
          <button 
            onClick={onConfirm}
            style={{ 
              padding: '8px 15px', cursor: 'pointer', border: 'none', 
              background: '#d93025', color: 'white', fontWeight: 'bold' 
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;