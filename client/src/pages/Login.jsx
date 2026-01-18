import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const mySubmitFunc = async (e) => {
    e.preventDefault();
    setErr('');

    if (!email.includes('@') || !email.includes('.')) {
      setErr('Invalid email format');
      return;
    }

    try {
      const res = await fetch('/api/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          password: pass
        })
      });

      const data = await res.json();

      if (res.ok) {
        login(data.user, data.token); 
        navigate('/');
      } else {
        setErr(data.message || 'Login failed');
      }
    } catch (e) {
      setErr('Server error');
    }
  };

  return (
    <div style={{ marginTop: '50px', textAlign: 'center' }}>
      <h2>Login to CS Drive</h2>
      
      <form onSubmit={mySubmitFunc} style={{ display: 'inline-block', textAlign: 'left' }}>
        <div>
          <label>Email:</label><br/>
          <input 
            type="text" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        
        <br/>
        
        <div>
          <label>Password:</label><br/>
          <input 
            type="password" 
            value={pass} 
            onChange={(e) => setPass(e.target.value)} 
            required 
          />
        </div>

        {err && <p style={{ color: 'red', fontWeight: 'bold' }}>{err}</p>}

        <br/>
        
        <button type="submit">Login</button>
      </form>

      <div style={{ marginTop: '15px' }}>
        <p>New user? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
};

export default Login;
