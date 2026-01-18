import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../components/Modal';

const FileViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    const [theFile, setTheFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [textBody, setTextBody] = useState('');
    const [userPermission, setUserPermission] = useState(null);
    const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
    const [notification, setNotification] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const loadFileData = async () => {
            try {
                const token = localStorage.getItem('token');
                const userStr = localStorage.getItem('user');
                const user = userStr ? JSON.parse(userStr) : null;
                
                const res = await fetch(`http://localhost:3000/api/files/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'X-User-Id': user?.id || ''
                    }
                });
                
                const data = await res.json();
                setTheFile(data);
                setTextBody(data.content || '');
                
                // Determine user's permission level
                if (data.ownerId === user?.id) {
                    setUserPermission('owner');
                } else {
                    try {
                        const permRes = await fetch(`http://localhost:3000/api/files/${id}/permissions`, {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'X-User-Id': user?.id || ''
                            }
                        });
                        
                        if (permRes.ok) {
                            const perms = await permRes.json();
                            const userPerm = perms.find(p => p.userId === user?.id);
                            if (userPerm) {
                                setUserPermission(userPerm.permission);
                            }
                        }
                    } catch (permErr) {
                        console.log("Could not fetch permissions", permErr);
                    }
                }
                
                setLoading(false);
            } catch (err) {
                console.log("error happened with fetch!", err);
                setLoading(false);
            }
        };

        loadFileData();
    }, [id]);

    const handleSave = async () => {
        if (userPermission !== 'write' && userPermission !== 'owner') {
            setNotification("You don't have permission to edit this file");
            setTimeout(() => setNotification(null), 3000);
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;
            
            const res = await fetch(`http://localhost:3000/api/files/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'X-User-Id': user?.id || ''
                },
                body: JSON.stringify({ content: textBody })
            });

            if (res.ok) {
                setNotification("Changes saved successfully");
                setTimeout(() => setNotification(null), 3000);
                setIsEditing(false);
                setTheFile(prev => ({ ...prev, content: textBody }));
            } else {
                setNotification("Failed to save file");
                setTimeout(() => setNotification(null), 3000);
            }
        } catch (e) {
            setNotification("Error saving file");
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const handleDeleteClick = () => {
        setIsModalOpen(true);
    };

    const confirmTheDelete = async () => {
        setIsModalOpen(false);
        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;
            
            const res = await fetch(`http://localhost:3000/api/files/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-User-Id': user?.id || ''
                }
            });

            if (res.ok) {
                setNotification("File moved to trash");
                setTimeout(() => setNotification(null), 3000);
                navigate('/');
            }
        } catch (err) {
            setNotification("Error deleting file");
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const downloadMe = () => {
        if (theFile && theFile.content) {
            const blob = new Blob([theFile.content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = theFile.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    if (loading) return <div className="page-container"><p>Wait, loading...</p></div>;
    if (!theFile) return <div className="page-container"><p>File not found!</p></div>;

    const fileName = theFile.name || '';
    const fileExtension = fileName.includes('.') ? fileName.split('.').pop().toLowerCase().trim() : '';
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
    const textExtensions = ['txt', 'md', 'json', 'js', 'jsx', 'html', 'css', 'xml', 'csv', 'log', 'conf', 'ini'];
    
    const isImage = imageExtensions.includes(fileExtension);
    const isTextFile = textExtensions.includes(fileExtension);
    
    const canEdit = userPermission === 'owner' || userPermission === 'write';
    const canDelete = userPermission === 'owner';

    return (
        <div className="page-container" style={{ padding: '20px' }}>
            <button onClick={() => navigate(-1)}>Go Back</button>
            <hr />
            
            <h1 style={{ color: '#1a73e8' }}>{theFile.name}</h1>
            
            {userPermission === 'read' && (
                <div style={{ padding: '8px 12px', backgroundColor: '#e8f0fe', border: '1px solid #1a73e8', borderRadius: '4px', marginBottom: '10px' }}>
                    <span style={{ color: '#1a73e8', fontSize: '14px' }}>📖 View-only (You have read-only access)</span>
                </div>
            )}

            <div style={{ margin: '20px 0', backgroundColor: '#f5f5f5', padding: '20px', minHeight: '400px' }}>
                {isImage ? (
                    <div style={{
                        width: '100%',
                        maxHeight: '50vh',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: '#f5f5f5',
                        overflow: 'hidden'
                    }}>
                        <img 
                            src={theFile.content} 
                            alt="file" 
                            style={{ 
                                maxWidth: '90%',
                                maxHeight: '50vh',
                                width: 'auto', 
                                height: 'auto', 
                                objectFit: 'contain',
                                display: 'block'
                            }} 
                        />
                    </div>
                ) : isTextFile ? (
                    <div>
                        {!isEditing ? (
                            <div style={{ 
                                width: '100%',
                                maxWidth: '850px',
                                margin: '0 auto',
                                backgroundColor: 'white',
                                boxShadow: '0 0 5px rgba(0,0,0,0.1)',
                                minHeight: '400px'
                            }}>
                                <div style={{
                                    padding: '40px 60px',
                                    fontFamily: 'Arial, sans-serif',
                                    fontSize: '14px',
                                    lineHeight: '1.6',
                                    color: '#202124',
                                    whiteSpace: 'pre-wrap',
                                    wordWrap: 'break-word',
                                    overflowY: 'auto',
                                    maxHeight: '70vh'
                                }}>
                                    {textBody}
                                </div>
                            </div>
                        ) : (
                            <>
                                <textarea 
                                    value={textBody} 
                                    onChange={(e) => setTextBody(e.target.value)} 
                                    rows="20" 
                                    style={{ width: '100%', border: '1px solid #ccc', fontFamily: 'monospace', fontSize: '14px', padding: '10px' }}
                                />
                                <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                                    <button 
                                        onClick={handleSave} 
                                        style={{ backgroundColor: 'green', color: 'white', padding: '10px 20px', border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                    >
                                        Save Changes
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setTextBody(theFile.content || '');
                                            setIsEditing(false);
                                        }} 
                                        style={{ backgroundColor: 'gray', color: 'white', padding: '10px 20px', border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </>
                        )}
                        
                        {!isEditing && isTextFile && (userPermission === 'owner' || userPermission === 'write') && (
                            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                <button 
                                    onClick={() => setIsEditing(true)} 
                                    style={{ backgroundColor: '#1a73e8', color: 'white', padding: '10px 20px', border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                >
                                    ✏️ Edit File
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <p style={{ fontSize: '18px', color: '#5f6368' }}>This file type cannot be previewed.</p>
                        <p style={{ fontSize: '14px', color: '#5f6368' }}>Use the Download button below to view the file.</p>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
                <button onClick={downloadMe} style={{ padding: '10px' }}>
                    Download Now
                </button>
                {canDelete && (
                    <button 
                        onClick={handleDeleteClick} 
                        style={{ padding: '10px', backgroundColor: 'red', color: 'white', border: 'none' }}
                    >
                        Delete File
                    </button>
                )}
            </div>

            {notification && (
                <div className="notification-banner">
                    {notification}
                </div>
            )}

            <Modal 
                isOpen={isModalOpen}
                title="Are you sure?"
                onClose={() => setIsModalOpen(false)}
                onConfirm={confirmTheDelete}
                confirmText="Yes, Delete"
            >
                <p>Do you really want to delete <b>{theFile.name}</b>? It will be moved to trash.</p>
            </Modal>
        </div>
    );
};

export default FileViewer;
