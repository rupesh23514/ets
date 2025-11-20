import React, { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function VerificationPage() {
  const { loading, resendVerification } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  
  useEffect(() => {
    // Check if user came from verification link
    const verified = searchParams.get('verified');
    const emailParam = searchParams.get('email');
    
    if (verified === 'true') {
      setVerificationStatus('verified');
      setMessage('Your email has been successfully verified! You can now log in.');
      
      // Auto redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', {
          state: { message: 'Email verified! Please log in with your credentials.' }
        });
      }, 3000);
    }
    
    // Get email from URL params or location state
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    } else if (location.state?.email) {
      setEmail(location.state.email);
    }
    
    // Get message from location state
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location, searchParams, navigate]);

  const handleResendVerification = async () => {
    if (!email) {
      setMessage('Email address is required to resend verification.');
      return;
    }
    
    try {
      setIsResending(true);
      setResendSuccess(false);
      
      const result = await resendVerification(email);
      
      setResendSuccess(true);
      setMessage(result.message || 'Verification email sent successfully! Please check your inbox.');
      
    } catch (error) {
      console.error('Resend verification error:', error);
      setMessage(error.message || 'Failed to resend verification email. Please try again.');
    } finally {
      setIsResending(false);
    }
  };
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] bg-black">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-900 rounded-lg shadow-lg border-violet-900 border">
        <div className="text-center">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-16 w-16 mx-auto text-primary" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" 
            />
          </svg>
          
          <h1 className="mt-4 text-2xl font-bold text-white">
            {verificationStatus === 'verified' ? 'Email Verified!' : 'Verify your email'}
          </h1>
          
          {email && (
            <p className="mt-2 text-primary font-medium">
              {email}
            </p>
          )}
        </div>

        <div className={`p-4 rounded-md text-sm ${
          verificationStatus === 'verified' 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-primary/10 text-primary'
        }`}>
          {message ? (
            <p className="font-medium">{message}</p>
          ) : (
            <p className="font-medium">
              We've sent a verification link to your email address. Please check your inbox and click the verification link to complete your registration.
            </p>
          )}
          
          {verificationStatus === 'verified' && (
            <div className="mt-3">
              <p className="text-sm text-green-600">
                Redirecting you to login page in a few seconds...
              </p>
            </div>
          )}
        </div>

        {/* Resend verification section */}
        {verificationStatus !== 'verified' && (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-gray-400 text-sm mb-3">
                Didn't receive the email? Check your spam folder or resend the verification email.
              </p>
              
              <button
                onClick={handleResendVerification}
                disabled={isResending || !email}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isResending ? 'Sending...' : 'Resend Verification Email'}
              </button>
              
              {resendSuccess && (
                <p className="mt-2 text-green-600 text-sm">
                  ✓ Verification email sent successfully!
                </p>
              )}
            </div>

            {!email && (
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Enter your email to resend verification:
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-gray-800 border-gray-600 text-white"
                  placeholder="Enter your email"
                />
              </div>
            )}
          </div>
        )}

        {/* Bottom section with links */}
        <div className="space-y-4 text-center">
          <p className="text-sm text-gray-400">
            The verification link will expire in 24 hours. If you don't see the email, check your spam folder.
          </p>
          
          <div className="pt-4 border-t border-gray-600">
            <p className="text-sm text-gray-300">
              Already verified your email?{' '}
              <Link to="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <div className="pt-2">
            <p className="text-sm text-gray-400">
              Need help?{' '}
              <Link to="/resend-verification" className="text-primary hover:underline">
                Contact support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerificationPage;