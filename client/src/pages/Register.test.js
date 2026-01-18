import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Register from './Register';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Helper to render with router
const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Register Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    test('renders registration form with all fields', () => {
      renderWithRouter(<Register />);
      
      expect(screen.getByText('Create your Account')).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/profile image/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    test('renders link to login page', () => {
      renderWithRouter(<Register />);
      
      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute('href', '/login');
    });
  });

  describe('Email Validation', () => {
    test('shows error when email is empty', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Email is required')).toBeInTheDocument();
      });
    });

    test('shows error for invalid email format', async () => {
      renderWithRouter(<Register />);
      
      const emailInput = screen.getByLabelText(/email address/i);
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      });
    });

    test('accepts valid email format', async () => {
      renderWithRouter(<Register />);
      
      const emailInput = screen.getByLabelText(/email address/i);
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Invalid email format')).not.toBeInTheDocument();
      });
    });
  });

  describe('Password Validation', () => {
    test('shows error when password is empty', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Password is required')).toBeInTheDocument();
      });
    });

    test('shows error when password is less than 8 characters', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      fireEvent.change(passwordInput, { target: { value: 'Pass1!' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
      });
    });

    test('shows error when password has no letters', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      fireEvent.change(passwordInput, { target: { value: '12345678!' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Password must contain letters')).toBeInTheDocument();
      });
    });

    test('shows error when password has no symbols', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      fireEvent.change(passwordInput, { target: { value: 'Password123' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Password must contain at least one symbol')).toBeInTheDocument();
      });
    });

    test('accepts valid password', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Password must be at least 8 characters')).not.toBeInTheDocument();
        expect(screen.queryByText('Password must contain letters')).not.toBeInTheDocument();
        expect(screen.queryByText('Password must contain at least one symbol')).not.toBeInTheDocument();
      });
    });
  });

  describe('Confirm Password Validation', () => {
    test('shows error when confirm password is empty', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Please confirm your password')).toBeInTheDocument();
      });
    });

    test('shows error when passwords do not match', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      
      fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
      fireEvent.change(confirmPasswordInput, { target: { value: 'DifferentPass123!' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
      });
    });

    test('accepts matching passwords', async () => {
      renderWithRouter(<Register />);
      
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      
      fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
      fireEvent.change(confirmPasswordInput, { target: { value: 'Password123!' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Passwords do not match')).not.toBeInTheDocument();
      });
    });
  });

  describe('Name Validation', () => {
    test('shows error when display name is empty', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Display name is required')).toBeInTheDocument();
      });
    });

    test('accepts valid display name', async () => {
      renderWithRouter(<Register />);
      
      const nameInput = screen.getByLabelText(/display name/i);
      fireEvent.change(nameInput, { target: { value: 'John Doe' } });
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Display name is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Image Validation', () => {
    test('shows error when profile image is not selected', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Profile image is required')).toBeInTheDocument();
      });
    });

    test('shows image preview after file selection', async () => {
      renderWithRouter(<Register />);
      
      const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
      const fileInput = screen.getByLabelText(/profile image/i);
      
      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onloadend: null,
        result: 'data:image/png;base64,dummydata'
      };
      
      global.FileReader = jest.fn(() => mockFileReader);
      
      fireEvent.change(fileInput, { target: { files: [file] } });
      
      // Simulate FileReader completion
      mockFileReader.onloadend();
      
      await waitFor(() => {
        const previewImage = screen.getByAltText(/profile preview/i);
        expect(previewImage).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    test('submits form with valid data', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          status: 201,
          json: () => Promise.resolve({}),
        })
      );

      renderWithRouter(<Register />);
      
      // Fill all fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@example.com' }
      });
      fireEvent.change(screen.getByLabelText(/display name/i), {
        target: { value: 'Test User' }
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Password123!' }
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'Password123!' }
      });
      
      // Mock image selection
      const file = new File(['dummy'], 'test.png', { type: 'image/png' });
      const fileInput = screen.getByLabelText(/profile image/i);
      
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onloadend: null,
        result: 'data:image/png;base64,test'
      };
      global.FileReader = jest.fn(() => mockFileReader);
      
      fireEvent.change(fileInput, { target: { files: [file] } });
      mockFileReader.onloadend();
      
      // Submit
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: expect.stringContaining('test@example.com')
        });
        expect(mockNavigate).toHaveBeenCalledWith('/login', {
          state: { message: 'Registration successful! Please log in.' }
        });
      });
    });

    test('displays server error when email is already taken', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          status: 400,
          json: () => Promise.resolve({ error: 'email already taken' }),
        })
      );

      renderWithRouter(<Register />);
      
      // Fill all fields with valid data
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'existing@example.com' }
      });
      fireEvent.change(screen.getByLabelText(/display name/i), {
        target: { value: 'Test User' }
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Password123!' }
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'Password123!' }
      });
      
      // Mock image
      const file = new File(['dummy'], 'test.png', { type: 'image/png' });
      const fileInput = screen.getByLabelText(/profile image/i);
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onloadend: null,
        result: 'data:image/png;base64,test'
      };
      global.FileReader = jest.fn(() => mockFileReader);
      fireEvent.change(fileInput, { target: { files: [file] } });
      mockFileReader.onloadend();
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('email already taken')).toBeInTheDocument();
      });
    });

    test('disables submit button while submitting', async () => {
      global.fetch = jest.fn(() => new Promise(() => {})); // Never resolves

      renderWithRouter(<Register />);
      
      // Fill required fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@example.com' }
      });
      fireEvent.change(screen.getByLabelText(/display name/i), {
        target: { value: 'Test' }
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Pass123!' }
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'Pass123!' }
      });
      
      const file = new File(['dummy'], 'test.png', { type: 'image/png' });
      const fileInput = screen.getByLabelText(/profile image/i);
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onloadend: null,
        result: 'data:image/png;base64,test'
      };
      global.FileReader = jest.fn(() => mockFileReader);
      fireEvent.change(fileInput, { target: { files: [file] } });
      mockFileReader.onloadend();
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled();
      });
    });
  });

  describe('Error Clearing', () => {
    test('clears field error when user types', async () => {
      renderWithRouter(<Register />);
      
      const submitButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Email is required')).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email address/i);
      fireEvent.change(emailInput, { target: { value: 't' } });
      
      await waitFor(() => {
        expect(screen.queryByText('Email is required')).not.toBeInTheDocument();
      });
    });
  });
});
