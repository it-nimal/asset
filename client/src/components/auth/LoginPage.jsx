import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, Lock, User, ShieldCheck, Mail, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';
import { api } from '../../services/api';
import logo from '../photos/VitromedLogo.png';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot Password / OTP Reset state: 'login' | 'request' | 'verify' | 'reset'
  const [authView, setAuthView] = useState('login');
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const openForgotPassword = () => {
    setAuthView('request');
    setResetIdentifier(username.trim());
    setResetOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setInfoMessage('');
  };

  const backToLogin = () => {
    setAuthView('login');
    setErrorMessage('');
    setInfoMessage('');
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const id = resetIdentifier.trim();
    if (!id) {
      setErrorMessage('Please enter your registered email address or username.');
      return;
    }

    setOtpSubmitting(true);
    try {
      const res = await api.forgotPasswordOtp(id);
      const msg = res.maskedEmail
        ? `6-digit OTP sent to ${res.maskedEmail} (valid for ${res.expiresMinutes || 10} minutes).`
        : res.message || 'If your account exists, a 6-digit OTP has been sent to your registered email.';
      setInfoMessage(msg);
      setAuthView('verify');
      setResendCooldown(60);
      toast.success('OTP sent to your registered email', 'OTP Sent');
    } catch (err) {
      setErrorMessage(err.message || 'Could not send reset OTP.');
      toast.error(err.message || 'OTP request failed', 'Error');
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanOtp = resetOtp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMessage('Please enter the 6-digit numeric OTP from your email.');
      return;
    }

    setOtpSubmitting(true);
    try {
      await api.verifyResetOtp(resetIdentifier.trim(), cleanOtp);
      setInfoMessage('OTP verified. Enter your new password below.');
      setAuthView('reset');
    } catch (err) {
      setErrorMessage(err.message || 'Invalid or expired OTP.');
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleResetWithOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setOtpSubmitting(true);
    try {
      const res = await api.resetPasswordWithOtp(resetIdentifier.trim(), resetOtp.trim(), newPassword);
      toast.success(res.message || 'Password updated! Sign in with your new password.', 'Password Reset');
      setUsername(resetIdentifier.trim());
      setPassword('');
      setAuthView('login');
      setInfoMessage('Password reset successfully. Please sign in with your new password.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to reset password.');
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!username.trim()) {
      setErrorMessage('Please enter your username or email address.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Please enter your password.');
      return;
    }

    try {
      const res = await login(username.trim(), password.trim());
      if (res && res.success) {
        toast.success(`Signed in as ${res.user?.name || 'Administrator'}`, 'Welcome');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Invalid credentials. Please verify your username and password.');
      toast.error(err.message || 'Authentication failed', 'Sign In Error');
    }
  };

  const handleFillAdmin = () => {
    setUsername('admin');
    setPassword('Admin@123');
    setErrorMessage('');
    toast.info('Admin credentials auto-filled', 'Quick Access');
  };

  return (
    <div className="login-viewport">
      <div className="login-container">
        {/* Company / Application Header */}
        <div className="login-brand-section">
          <div className="login-logo-wrapper">
            <img src={logo} alt="Vitromed Logo" className="login-brand-logo" />
          </div>
          <h1 className="login-brand-title">IT Asset Management</h1>
          <p className="login-brand-subtitle">Vitromed Healthcare Internal Portal</p>
        </div>

        {/* Login / Forgot Password Card */}
        <div className="login-card">
          <div className="login-card-header">
            <h2 className="login-card-title">
              {authView === 'login'
                ? 'Welcome back'
                : authView === 'request'
                  ? 'Reset Password'
                  : authView === 'verify'
                    ? 'Enter Verification OTP'
                    : 'Create New Password'}
            </h2>
            <p className="login-card-desc">
              {authView === 'login'
                ? 'Sign in to your account to continue'
                : authView === 'request'
                  ? 'We will email a 6-digit OTP to your registered address'
                  : authView === 'verify'
                    ? 'Check your inbox for the 6-digit verification code'
                    : 'Choose a strong password (minimum 6 characters)'}
            </p>
          </div>

          {/* Info Banner */}
          {infoMessage && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.55rem',
                padding: '0.7rem 0.85rem',
                borderRadius: '8px',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: '0.82rem',
                marginBottom: '0.9rem',
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Validation / Error Banner */}
          {errorMessage && (
            <div className="login-error-alert" role="alert">
              <AlertCircle size={16} className="login-error-icon" />
              <span className="login-error-text">{errorMessage}</span>
            </div>
          )}

          {authView === 'login' && (
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {/* Username Field */}
            <div className="login-field-group">
              <label htmlFor="login-username" className="login-field-label">
                Email / Username
              </label>
              <div className="login-input-wrapper">
                <span className="login-input-icon">
                  <User size={16} />
                </span>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="admin or username@vitromed.com"
                  autoComplete="username"
                  className="login-text-input"
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="login-field-group">
              <div className="login-label-split">
                <label htmlFor="login-password" className="login-field-label">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotPassword}
                  className="login-helper-link"
                >
                  Forgot password?
                </button>
              </div>
              <div className="login-input-wrapper">
                <span className="login-input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="login-text-input has-toggle"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="login-password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Options Row: Remember Me & Quick Helper */}
            <div className="login-options-bar">
              <label className="login-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="login-checkbox"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={handleFillAdmin}
                className="login-helper-link"
                title="Fill default admin credentials"
              >
                Auto-fill Admin
              </button>
            </div>

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="login-primary-btn"
            >
              {loading ? (
                <span className="login-btn-loading">
                  <span className="login-spinner" />
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
          )}

          {authView === 'request' && (
            <form onSubmit={handleRequestOtp} className="login-form" noValidate>
              <div className="login-field-group">
                <label htmlFor="reset-identifier" className="login-field-label">
                  Registered Email or Username
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
                    <Mail size={16} />
                  </span>
                  <input
                    id="reset-identifier"
                    type="text"
                    value={resetIdentifier}
                    onChange={(e) => {
                      setResetIdentifier(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="you@vitromed.com or username"
                    className="login-text-input"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={otpSubmitting} className="login-primary-btn">
                {otpSubmitting ? (
                  <span className="login-btn-loading">
                    <span className="login-spinner" />
                    Sending OTP...
                  </span>
                ) : (
                  'Send OTP'
                )}
              </button>

              <div className="login-options-bar" style={{ justifyContent: 'center', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  onClick={backToLogin}
                  className="login-helper-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <ArrowLeft size={14} /> Back to Sign In
                </button>
              </div>
            </form>
          )}

          {authView === 'verify' && (
            <form onSubmit={handleVerifyOtp} className="login-form" noValidate>
              <div className="login-field-group">
                <label htmlFor="reset-otp" className="login-field-label">
                  6-Digit OTP Code
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
                    <KeyRound size={16} />
                  </span>
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => {
                      setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Enter 6-digit OTP"
                    className="login-text-input"
                    style={{ letterSpacing: '0.25rem', fontWeight: 700 }}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div className="login-options-bar">
                <button
                  type="button"
                  onClick={backToLogin}
                  className="login-helper-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <ArrowLeft size={13} /> Back to Sign In
                </button>

                <button
                  type="button"
                  disabled={otpSubmitting || resendCooldown > 0}
                  onClick={handleRequestOtp}
                  className="login-helper-link"
                  style={{ opacity: resendCooldown > 0 ? 0.55 : 1 }}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <button type="submit" disabled={otpSubmitting} className="login-primary-btn">
                {otpSubmitting ? (
                  <span className="login-btn-loading">
                    <span className="login-spinner" />
                    Verifying...
                  </span>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </form>
          )}

          {authView === 'reset' && (
            <form onSubmit={handleResetWithOtp} className="login-form" noValidate>
              <div className="login-field-group">
                <label htmlFor="new-reset-password" className="login-field-label">
                  New Password
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="new-reset-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Minimum 6 characters"
                    className="login-text-input has-toggle"
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="login-password-toggle"
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="login-field-group">
                <label htmlFor="confirm-reset-password" className="login-field-label">
                  Confirm New Password
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="confirm-reset-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Re-enter new password"
                    className="login-text-input"
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={otpSubmitting} className="login-primary-btn">
                {otpSubmitting ? (
                  <span className="login-btn-loading">
                    <span className="login-spinner" />
                    Updating Password...
                  </span>
                ) : (
                  'Reset Password'
                )}
              </button>

              <div className="login-options-bar" style={{ justifyContent: 'center', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  onClick={backToLogin}
                  className="login-helper-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <ArrowLeft size={14} /> Back to Sign In
                </button>
              </div>
            </form>
          )}

          {/* Discreet Credentials Helper */}
          {authView === 'login' && (
          <div className="login-creds-hint">
            <span>Default Administrator: </span>
            <code>admin</code> / <code>Admin@123</code>
          </div>
          )}
        </div>

        {/* Security & Access Notice Footer */}
        <footer className="login-secure-footer">
          <div className="login-secure-badge">
            <ShieldCheck size={14} className="login-shield-icon" />
            <span>Secure access to IT Asset Management</span>
          </div>
          <p className="login-copyright">
            &copy; {new Date().getFullYear()} Vitromed Healthcare. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
