import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import the modal we made
import Modal from '../components/Modal';

const FileViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [theFile, setTheFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [textBody, setTextBody] = useState('');

    // state for showing the delete popup (SCRUM-126)
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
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
                setTextBody(data.content || ''); 
                setLoading(false);
            } catch (err) {
                console.log("error happened with fetch!", err);
                setLoading(false);
            }
        };

        loadFileData();
    }, [id]);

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

    // this only opens the modal now, no window.confirm!
    const handleDeleteClick = () => {
        setIsModalOpen(true);
    };

    // this is the real delete function for the modal
    const confirmTheDelete = async () => {
        setIsModalOpen(false); // close modal first
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/files/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            if (res.ok) {
                alert("File deleted!");
                navigate('/'); 
            }
        } catch (err) {
            alert("Problem with delete");
        }
    };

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
                {/* calling the modal trigger instead of deleteMe */}
                <button 
                    onClick={handleDeleteClick} 
                    style={{ padding: '10px', backgroundColor: 'red', color: 'white', border: 'none' }}
                >
                    Delete File
                </button>
            </div>

            {/* here is our reusable modal for SCRUM-126 */}
            <Modal 
                isOpen={isModalOpen}
                title="Are you sure?"
                onClose={() => setIsModalOpen(false)}
                onConfirm={confirmTheDelete}
                confirmText="Yes, Delete"
            >
                <p>Do you really want to delete <b>{theFile.name}</b>? you can't get it back later.</p>
            </Modal>
        </div>
    );
};

export default FileViewer;