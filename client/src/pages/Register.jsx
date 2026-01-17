import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    picture: null
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation functions (Single Responsibility)
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    // At least 8 chars, contains letters and symbols
    if (password.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (!/[a-zA-Z]/.test(password)) {
      return 'Password must contain letters';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return 'Password must contain at least one symbol';
    }
    return null;
  };

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        newErrors.password = passwordError;
      }
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Name validation
    if (!formData.name) {
      newErrors.name = 'Display name is required';
    }

    // Image validation
    if (!formData.picture) {
      newErrors.picture = 'Profile image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    setServerError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({
          ...prev,
          picture: 'Please select an image file'
        }));
        return;
      }

      // Convert to base64 for preview and storage
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData(prev => ({
          ...prev,
          picture: reader.result
        }));
        setErrors(prev => ({
          ...prev,
          picture: ''
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          picture: formData.picture
        })
      });

      if (response.status === 201) {
        // Registration successful, redirect to login
        navigate('/login', { 
          state: { message: 'Registration successful! Please log in.' }
        });
      } else {
        const data = await response.json();
        setServerError(data.error || 'Registration failed');
      }
    } catch (error) {
      setServerError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h1>Create your Account</h1>
        <p className="subtitle">Join CS Drive</p>

        {serverError && (
          <div className="error-banner">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
            {errors.email && (
              <span className="error-text">{errors.email}</span>
            )}
          </div>

          {/* Display Name Field */}
          <div className="form-group">
            <label htmlFor="name">Display Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              placeholder="Enter your name"
              autoComplete="name"
              required
            />
            {errors.name && (
              <span className="error-text">{errors.name}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              placeholder="At least 8 characters with letters & symbols"
              autoComplete="new-password"
              required
            />
            {errors.password && (
              <span className="error-text">{errors.password}</span>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? 'error' : ''}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
            />
            {errors.confirmPassword && (
              <span className="error-text">{errors.confirmPassword}</span>
            )}
          </div>

          {/* Profile Image Field */}
          <div className="form-group">
            <label htmlFor="picture">Profile Image</label>
            <input
              type="file"
              id="picture"
              name="picture"
              onChange={handleImageChange}
              accept="image/*"
              className={errors.picture ? 'error' : ''}
              required
            />
            {errors.picture && (
              <span className="error-text">{errors.picture}</span>
            )}
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Profile preview" />
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Link to Login */}
        <div className="login-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>

      <style jsx>{`
        .register-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background-color: #f5f5f5;
          padding: 20px;
        }

        .register-card {
          background: white;
          border-radius: 8px;
          padding: 40px;
          max-width: 450px;
          width: 100%;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        h1 {
          font-size: 24px;
          font-weight: 400;
          margin: 0 0 8px 0;
          color: #202124;
        }

        .subtitle {
          font-size: 16px;
          color: #5f6368;
          margin: 0 0 32px 0;
        }

        .error-banner {
          background-color: #fce8e6;
          border: 1px solid #d93025;
          color: #d93025;
          padding: 12px 16px;
          border-radius: 4px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .form-group {
          margin-bottom: 24px;
        }

        label {
          display: block;
          font-size: 14px;
          color: #5f6368;
          margin-bottom: 8px;
          font-weight: 500;
        }

        input[type="email"],
        input[type="text"],
        input[type="password"] {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #dadce0;
          border-radius: 4px;
          font-size: 16px;
          transition: border-color 0.2s;
          box-sizing: border-box;
        }

        input[type="email"]:focus,
        input[type="text"]:focus,
        input[type="password"]:focus {
          outline: none;
          border-color: #1a73e8;
        }

        input.error {
          border-color: #d93025;
        }

        input[type="file"] {
          width: 100%;
          padding: 8px 0;
          font-size: 14px;
        }

        .error-text {
          display: block;
          color: #d93025;
          font-size: 12px;
          margin-top: 6px;
        }

        .image-preview {
          margin-top: 12px;
          text-align: center;
        }

        .image-preview img {
          max-width: 150px;
          max-height: 150px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #dadce0;
        }

        .submit-btn {
          width: 100%;
          background-color: #1a73e8;
          color: white;
          border: none;
          border-radius: 4px;
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-top: 8px;
        }

        .submit-btn:hover:not(:disabled) {
          background-color: #1765cc;
        }

        .submit-btn:disabled {
          background-color: #dadce0;
          cursor: not-allowed;
        }

        .login-link {
          text-align: center;
          margin-top: 24px;
          font-size: 14px;
          color: #5f6368;
        }

        .login-link a {
          color: #1a73e8;
          text-decoration: none;
          font-weight: 500;
        }

        .login-link a:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Register;
