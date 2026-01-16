import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const FileViewer = () => {
    // get file id from the url params
    const { id } = useParams();
    const navigate = useNavigate();
    
    // states for file data and loading
    const [theFile, setTheFile] = useState(null);
    const [loading, setLoading] = useState(true);
    // state for the text inside the file so we can edit
    const [textBody, setTextBody] = useState('');

    useEffect(() => {
        // function to fetch file data from server
        const loadFileData = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`/api/files/${id}`, {
                    headers: {
                        'Authorization': 'Bearer ' + token
                    }
                });
                
                const data = await res.json();
                setTheFile(data);
                setTextBody(data.content || ''); // put content in state for edit
                setLoading(false);
            } catch (err) {
                console.log("error happened with fetch!", err);
                setLoading(false);
            }
        };

        loadFileData();
    }, [id]);

    // save changes to text file - put request to server
    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/files/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({ content: textBody })
            });

            if (res.ok) {
                alert("Saved success!");
            } else {
                alert("Save failed on server...");
            }
        } catch (e) {
            alert("Error in saving process");
        }
    };

    // delete file function
    const deleteMe = async () => {
        const check = window.confirm("Are you really sure to delete?");
        if (!check) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/files/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            if (res.ok) {
                alert("File deleted!");
                navigate('/'); // go back home
            }
        } catch (err) {
            alert("Problem with delete");
        }
    };

    // download function - open in new tab
    const downloadMe = () => {
        const token = localStorage.getItem('token');
        window.open(`/api/files/${id}/download?token=${token}`, '_blank');
    };

    if (loading) return <div className="page-container"><p>Wait, loading...</p></div>;
    if (!theFile) return <div className="page-container"><p>File not found!</p></div>;

    return (
        <div className="page-container" style={{ padding: '20px' }}>
            <button onClick={() => navigate(-1)}>Go Back</button>
            <hr />
            
            <h1 style={{ color: '#1a73e8' }}>{theFile.name}</h1>

            <div style={{ margin: '20px 0', border: '1px solid gray', padding: '10px' }}>
                {/* if it image show img, if text show textarea for edit */}
                {theFile.type === 'image' ? (
                    <img 
                        src={theFile.content} 
                        alt="file" 
                        style={{ maxWidth: '100%', display: 'block', margin: 'auto' }} 
                    />
                ) : (
                    <div>
                        <textarea 
                            value={textBody} 
                            onChange={(e) => setTextBody(e.target.value)} 
                            rows="20" 
                            style={{ width: '100%', border: '1px solid #ccc' }}
                        />
                        <button onClick={handleSave} style={{ marginTop: '10px', backgroundColor: 'green', color: 'white' }}>
                            Save Text Changes
                        </button>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
                <button onClick={downloadMe} style={{ padding: '10px' }}>
                    Download Now
                </button>
                <button 
                    onClick={deleteMe} 
                    style={{ padding: '10px', backgroundColor: 'red', color: 'white', border: 'none' }}
                >
                    Delete File
                </button>
            </div>
        </div>
    );
};

export default FileViewer;