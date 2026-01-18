import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import SharedFiles from './pages/SharedFiles';
import Trash from './pages/Trash';
import SearchResults from './pages/SearchResults';
import FileOrFolderRouter from './components/FileOrFolderRouter';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <div className="App">
            <Routes>
              {/* public routes - no layout */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* protected routes - with layout */}
              <Route 
                path="/" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Home />
                    </Layout>
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/shared" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SharedFiles />
                    </Layout>
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/trash" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Trash />
                    </Layout>
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/search" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SearchResults />
                    </Layout>
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/files/:id" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <FileOrFolderRouter />
                    </Layout>
                  </ProtectedRoute>
                } 
              />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
