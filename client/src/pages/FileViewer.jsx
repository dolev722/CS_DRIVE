import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';

const FileViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    // states for file data and loading
    const [theFile, setTheFile] = useState(null);
    const [loading, setLoading] = useState(true);
    // state for the text inside the file so we can edit
    const [textBody, setTextBody] = useState('');
    const [userPermission, setUserPermission] = useState(null); // 'owner', 'write', 'read', or null
    const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        // function to fetch file data from server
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
                setTextBody(data.content || ''); // put content in state for edit
                
                // Determine user's permission level
                if (data.ownerId === user?.id) {
                    setUserPermission('owner');
                } else {
                    // Check if user has permissions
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
                                setUserPermission(userPerm.permission); // 'read' or 'write'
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

    // save changes to text file - put request to server
    const handleSave = async () => {
        // Only allow save if user has write or owner permission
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
                // Update the file object with new content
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

    // delete file function
    const deleteMe = async () => {
        const check = window.confirm("Are you really sure to delete?");
        if (!check) return;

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
                navigate('/'); // go back home
            }
        } catch (err) {
            setNotification("Error deleting file");
            setTimeout(() => setNotification(null), 3000);
        }
    };

    // download function - open in new tab
    const downloadMe = () => {
        // Create a blob and download directly from content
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

    // Detect file type based on extension
    const fileName = theFile.name || '';
    const fileExtension = fileName.includes('.') ? fileName.split('.').pop().toLowerCase().trim() : '';
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
    const textExtensions = ['txt', 'md', 'json', 'js', 'jsx', 'html', 'css', 'xml', 'csv', 'log', 'conf', 'ini'];
    
    // More robust detection - also check if content looks like text
    const isImage = imageExtensions.includes(fileExtension) || (theFile.content && theFile.content.startsWith('data:image/'));
    const isTextFile = textExtensions.includes(fileExtension) || 
                       (theFile.content && !theFile.content.startsWith('data:') && theFile.type === 'file');
    
    // Check if user can edit (owner or write permission)
    const canEdit = userPermission === 'owner' || userPermission === 'write';
    const canDelete = userPermission === 'owner'; // Only owners can delete

    return (
        <div className="page-container" style={{ padding: '20px' }}>
            <button onClick={() => navigate(-1)}>Go Back</button>
            <hr />
            
            <h1 style={{ color: '#1a73e8' }}>{theFile.name}</h1>
            
            {/* Permission indicator */}
            {userPermission === 'read' && (
                <div style={{ padding: '8px 12px', backgroundColor: '#e8f0fe', border: '1px solid #1a73e8', borderRadius: '4px', marginBottom: '10px' }}>
                    <span style={{ color: '#1a73e8', fontSize: '14px' }}>📖 View-only (You have read-only access)</span>
                </div>
            )}

            <div style={{ margin: '20px 0', backgroundColor: '#f5f5f5', padding: '20px', minHeight: '400px' }}>
                {/* Show image for image files */}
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
                    /* Show textarea for text files - DEFAULT IS READ-ONLY VIEW FOR EVERYONE */
                    <div>
                        {!isEditing ? (
                            /* Read-only DOCUMENT VIEWER - like Google Docs viewer */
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
                            /* Editable view - only shown when Edit button clicked */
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
                        
                        {/* Show Edit button for BOTH owner and write permission users, but ONLY if not already editing */}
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
                    /* For other files, show download message */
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
                        onClick={deleteMe} 
                        style={{ padding: '10px', backgroundColor: 'red', color: 'white', border: 'none' }}
                    >
                        Delete File
                    </button>
                )}
            </div>

            {/* Notification Banner */}
            {notification && (
                <div className="notification-banner">
                    {notification}
                </div>
            )}
        </div>
    );
};

export default FileViewer;
