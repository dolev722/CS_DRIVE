import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// shared files page - show things people sent to me
const SharedFiles = () => {
  // list for the files from server
  const [mySharedStuff, setMySharedStuff] = useState([]);
  const [isWait, setIsWait] = useState(true);

  useEffect(() => {
    // i need to get the shared files from the database
    const getSharedData = async () => {
      try {
        const token = localStorage.getItem('token');
        // sending request to the shared files endpoint
        const response = await fetch('/api/files/shared', {
          headers: {
            'Authorization': 'Bearer ' + token
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          setMySharedStuff(result); // put the data in state
        } else {
          console.log("server return error for shared");
        }
      } catch (e) {
        console.log("fetch shared fail!", e);
      } finally {
        setIsWait(false); // stop the loading text
      }
    };

    getSharedData();
  }, []);

  return (
    <div className="page-container" style={{ padding: '20px' }}>
      <h1>shared with me</h1>
      <p style={{ color: '#555' }}>here you can see files your friends share with you</p>
      <div style={{ height: '2px', backgroundColor: '#4285F4', width: '50px', marginBottom: '20px' }}></div>

      {isWait && <p>Wait a moment, loading shared stuff...</p>}

      {!isWait && mySharedStuff.length === 0 && (
        <p style={{ marginTop: '30px', fontStyle: 'italic' }}>No files shared with you yet :(</p>
      )}

      <div className="list-wrapper">
        {!isWait && mySharedStuff.map((item) => {
          return (
            <div key={item.id} style={{ marginBottom: '10px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ fontSize: '20px', marginRight: '12px' }}>📂</span>
                <div>
                  {/* use Link to go to viewer like we did in search */}
                  <Link to={`/files/${item.id}`} style={{ fontWeight: '600', textDecoration: 'none', color: '#1a73e8' }}>
                    {item.name}
                  </Link>
                  <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                    Sent by: {item.ownerEmail} | {item.type} file
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SharedFiles;