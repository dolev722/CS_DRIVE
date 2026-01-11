// main app - yuval
// sets up routing for the application

import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<div>Login Page</div>} />
                <Route path="/register" element={<div>Register Page</div>} />
                <Route path="/" element={<div>Home - CS Drive</div>} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
