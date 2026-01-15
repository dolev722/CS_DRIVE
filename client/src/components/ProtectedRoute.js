import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { token } = useContext(AuthContext);

    if (!token) {
        // אם אין טוקן, מחזירים אותו לדף הלוגין
        return <Navigate to="/login" />;
    }

    return children;
};

export default ProtectedRoute;