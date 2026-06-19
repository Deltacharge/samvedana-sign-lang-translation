import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './LoginPage.css';
import axios from '../axios';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      navigate('/main');
    } catch (err) {
      console.error('Login failed:', err.response?.data?.message || err.message);
      setError('Login failed. Please check your email and password.');
    }
  };

  // Guest login — sets a local guest token and skips authentication
  const handleGuestLogin = () => {
    localStorage.setItem('token', 'guest');
    localStorage.setItem('isGuest', 'true');
    navigate('/main');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="image-section" />
        <div className="content-section">
          <h2>Please login to your account</h2>
          <form onSubmit={handleLogin} className="login-form">
            {error && <div className="error-message">{error}</div>}
            <div className="form-group">
              <label htmlFor="email">EMAIL ADDRESS</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Email Address"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">PASSWORD</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Password"
              />
            </div>
            <div className="remember-me">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="remember">REMEMBER ME</label>
            </div>
            <button type="submit" id="login-submit-btn" className="login-button">
              LOGIN
            </button>
          </form>

          <div className="divider">
            <span>or</span>
          </div>

          <button
            id="guest-login-btn"
            className="guest-button"
            onClick={handleGuestLogin}
          >
            Continue as Guest 👤
          </button>

          <div className="signup-link">
            <p>Don't have an account?</p>
            <Link to="/signup">
              <button className="signup-button">SIGN UP</button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
