import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useToast } from '../context/ToastContext';

function EmailVerificationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [verificationStatus, setVerificationStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleEmailVerification = async () => {
      try {
        // Get the verification token from URL params
        const token = searchParams.get('token');
        const type = searchParams.get('type');
        
        if (!token || type !== 'email') {
          setVerificationStatus('error');
          setErrorMessage('Invalid verification link.');
          return;
        }

        // Verify the email using Supabase
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'email'
        });

        if (error) {
          console.error('Email verification error:', error);
          setVerificationStatus('error');
          setErrorMessage(error.message || 'Email verification failed.');
          showError('Email verification failed. Please try again.');
          return;
        }

        if (data.user) {
          setVerificationStatus('success');
          showSuccess('Email Verified — Welcome!');
          
          // Redirect to home page after a short delay
          setTimeout(() => {
            navigate('/');
          }, 2000);
        }
      } catch (err) {
        console.error('Unexpected error during email verification:', err);
        setVerificationStatus('error');
        setErrorMessage('An unexpected error occurred.');
        showError('Email verification failed. Please try again.');
      }
    };

    handleEmailVerification();
  }, [searchParams, navigate, showSuccess, showError]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full text-center">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <div className="mb-6">
            <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              EventTickets
            </Link>
          </div>

          {verificationStatus === 'verifying' && (
            <div>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold mb-4">Verifying Your Email</h2>
              <p className="text-gray-400">
                Please wait while we verify your email address...
              </p>
            </div>
          )}

          {verificationStatus === 'success' && (
            <div>
              <div className="text-6xl mb-4">✓</div>
              <h2 className="text-2xl font-bold mb-4 text-green-500">Email Verified!</h2>
              <p className="text-gray-400 mb-6">
                Your email has been successfully verified. You are now logged in and will be redirected to the home page.
              </p>
              <div className="animate-pulse text-gray-500">
                Redirecting in 2 seconds...
              </div>
            </div>
          )}

          {verificationStatus === 'error' && (
            <div>
              <div className="text-6xl mb-4">✕</div>
              <h2 className="text-2xl font-bold mb-4 text-red-500">Verification Failed</h2>
              <p className="text-gray-400 mb-6">
                {errorMessage || 'Unable to verify your email. The link may be expired or invalid.'}
              </p>
              <div className="space-y-4">
                <Link
                  to="/register"
                  className="block w-full bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Try Signing Up Again
                </Link>
                <Link
                  to="/login"
                  className="block w-full border border-gray-600 hover:bg-gray-800 px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmailVerificationPage;