import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const FileViewer = () => {
    // get id from url [cite: 216]
    const { id } = useParams();
    const navigate = useNavigate();
    
    // state for file and load
    const [theFile, setTheFile] = useState(null);
    const [isLoad, setIsLoad] = useState(true);

    useEffect(() => {
        // get data from server [cite: 48, 216]
        const getFile = async () => {
            try {
                const token = localStorage.getItem('token'); // need jwt for auth [cite: 56, 60]
                const res = await fetch(`/api/files/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}` 
                    }
                });
                
                const data = await res.json();
                setTheFile(data);
                setIsLoad(false);
            } catch (err) {
                console.log("error!", err);
                setIsLoad(false);
            }
        };

        getFile();
    }, [id]);

    // if still loading [cite: 96]
    if (isLoad) {
        return <p>Loading...</p>;
    }

    // if no file find [cite: 96]
    if (!theFile) {
        return <p>No file here...</p>;
    }

    return (
        <div style={{ padding: '15px' }}>
            <button onClick={() => navigate(-1)}>Go Back</button>
            <hr />
            
            <h1>{theFile.name}</h1>

            {/* check if image or text [cite: 45] */}
            {theFile.type === 'image' ? (
                <img 
                    src={theFile.content} 
                    style={{ width: '500px', border: '1px solid black' }} 
                />
            ) : (
                <textarea 
                    value={theFile.content} 
                    rows="15" 
                    style={{ width: '90%' }}
                    [cite_start]onChange={() => {}} // dummy for now [cite: 45]
                />
            )}

            <div style={{ marginTop: '10px' }}>
                <button onClick={() => alert('downloading...')}>Download</button> [cite: 216]
                <button style={{ marginLeft: '5px', color: 'red' }}>Delete File</button> [cite: 42]
            </div>
        </div>
    );
};

export default FileViewer;