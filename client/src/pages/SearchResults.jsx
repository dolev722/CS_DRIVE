import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

// search results page - shows files matching search query
const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query) {
      // todo: fetch search results from server
      // GET /api/search/:query
      setLoading(true);
      // placeholder - will be replaced with actual fetch
      setTimeout(() => {
        setResults([]);
        setLoading(false);
      }, 500);
    }
  }, [query]);

  return (
    <div className="page-container">
      <h1>search results for "{query}"</h1>
      {loading && <p>searching...</p>}
      {!loading && results.length === 0 && <p>no results found</p>}
      {!loading && results.length > 0 && (
        <div className="search-results">
          {/* todo: display search results */}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
