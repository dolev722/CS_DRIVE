import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

const SearchResults = () => {
    // maybe i will change this to use location later?
    const [params] = useSearchParams();
    var queryWord = params.get('q'); 
    
    const [myResults, setMyResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // function to clean the text from symbols
    const cleanWord = (word) => {
        if (!word) return "";
        return word.toLowerCase().trim();
    }

    useEffect(() => {
        let clean = cleanWord(queryWord);
        
        // if no search word, dont do anything
        if (clean === "") {
            setMyResults([]);
            return;
        }

        const startFetch = async () => {
            setIsSearching(true);
            setErrorMessage("");
            
            try {
                // get token and user from login storage
                const myToken = localStorage.getItem('token');
                const userStr = localStorage.getItem('user');
                const user = userStr ? JSON.parse(userStr) : null;
                
                if (!user || !user.id) {
                    setErrorMessage("Your login expired... go back to login page");
                    setIsSearching(false);
                    return;
                }
                
                // wait for response from server
                const response = await fetch(`/api/search/${encodeURIComponent(clean)}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': 'Bearer ' + myToken,
                        'X-User-Id': user.id
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setMyResults(data);
                } else {
                    if (response.status === 401) {
                        setErrorMessage("Your login expired... go back to login page");
                    } else {
                        setErrorMessage("Something is wrong with the server :(");
                    }
                }
            } catch (e) {
                console.log("Error in search fetch!!!", e);
                setErrorMessage("Check your internet or server...");
            } finally {
                setIsSearching(false);
            }
        };

        startFetch();
    }, [queryWord]);

    return (
        <div className="search-page" style={{ padding: '25px', fontFamily: 'Arial' }}>
            <h2 style={{ fontSize: '22px' }}>Search results for: {queryWord}</h2>
            <div style={{ borderTop: '1px solid gray', marginBottom: '20px' }}></div>

            {/* loading status */}
            {isSearching && <p style={{ color: 'blue' }}>Wait a second, searching...</p>}
            
            {/* error status */}
            {errorMessage !== "" && <div style={{ color: 'red', marginBottom: '10px' }}>{errorMessage}</div>}

            {/* no results check */}
            {!isSearching && myResults.length === 0 && errorMessage === "" && (
                <div style={{ marginTop: '40px' }}>
                    <p>Sorry, we could not find anything for "{queryWord}"</p>
                    <p style={{ fontSize: '13px', color: 'gray' }}>Try another file name maybe?</p>
                </div>
            )}

            {/* the list of files found */}
            <div className="list-container">
                {!isSearching && myResults.map((item) => {
                    const getIcon = () => {
                        if (item.type === 'folder') return '📁';
                        if (item.type === 'image') return '📷';
                        return '📝';
                    };
                    
                    return (
                        <div key={item.id} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
                            <Link to={`/files/${item.id}`} style={{ textDecoration: 'none', display: 'flex' }}>
                                <span style={{ marginRight: '15px', fontSize: '20px' }}>
                                    {getIcon()}
                                </span>
                                <div>
                                    <div style={{ color: '#007bff', fontWeight: 'bold' }}>{item.name}</div>
                                    <div style={{ fontSize: '11px', color: '#666' }}>
                                        Type: {item.type}
                                        {item.type !== 'folder' && item.size && ` | Size: ${item.size}KB`}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    );
                })}
            </div>
            
            {/* simple spacing at the bottom */}
            <div style={{ marginTop: '100px' }}></div>
        </div>
    );
};

export default SearchResults;
