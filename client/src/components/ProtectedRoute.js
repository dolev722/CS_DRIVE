import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { token } = useContext(AuthContext);

    if (!token) {
        // if no token return to login page
        return <Navigate to="/login" />;
    }

    return children;
};

export default ProtectedRoute;