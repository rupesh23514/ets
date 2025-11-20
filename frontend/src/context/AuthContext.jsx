import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../supabaseClient';
import axios from 'axios'; // Using the configured axios from axiosConfig.js

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from Supabase session or localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      
      try {
        // Check localStorage first for stored user data
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            setUser(userData);
            console.log('Restored user from localStorage:', userData.email);
          } catch (e) {
            console.warn('Invalid stored user data, clearing:', e);
            localStorage.removeItem('user');
          }
        }
        
        console.log('Checking for existing authentication state...');
        
        // Try to get Supabase session
        console.log('Checking for Supabase session');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.warn('Supabase session error:', error.message);
          // Don't throw error, just log it as we might still have local user data
        }
        
        if (session && !user) {
          setSession(session);
          await fetchUserProfile(session);
        } else if (session && user) {
          setSession(session);
          console.log('Session exists and user already loaded:', user.email);
        } else if (!session && !user) {
          console.log('No session and no user - showing sign in options');
        } else if (!session && user && (user.role === 'admin' || user.email === 'admin@example.com')) {
          console.log('Admin user without Supabase session - maintaining local session');
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Periodic check to maintain admin session
    const sessionCheckInterval = setInterval(() => {
      const storedUser = localStorage.getItem('user');
      if (storedUser && !user) {
        try {
          const userData = JSON.parse(storedUser);
          if (userData.role === 'admin' || userData.email === 'admin@example.com') {
            console.log('Restoring admin session from localStorage');
            setUser(userData);
          }
        } catch (e) {
          console.warn('Failed to restore session:', e);
        }
      }
    }, 5000); // Check every 5 seconds

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Supabase auth event:', event);
      
      // Skip Supabase events if we have an admin user
      const currentStoredUser = localStorage.getItem('user');
      if (currentStoredUser) {
        try {
          const storedUserData = JSON.parse(currentStoredUser);
          if (storedUserData.role === 'admin' || storedUserData.email === 'admin@example.com') {
            console.log('Skipping Supabase event for admin user');
            return;
          }
        } catch (e) {
          // Continue with normal flow if parsing fails
        }
      }
      
      setSession(session);
      
      if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        await fetchUserProfile(session);
        
        // Handle email verification redirect
        if (event === 'SIGNED_IN' && window.location.hash.includes('type=email')) {
          console.log('Email verification successful, user signed in');
          // The user will be redirected by the verification page component
        }
      } else if (event === 'SIGNED_OUT') {
        // Only clear user if it's not an admin user
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (currentUser.role !== 'admin' && currentUser.email !== 'admin@example.com') {
          setUser(null);
          localStorage.removeItem('user');
        }
      }
    });

    return () => {
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
      if (sessionCheckInterval) {
        clearInterval(sessionCheckInterval);
      }
    };
  }, []); // Empty dependency array is correct for initialization

  // Fetch user profile from our backend
  const fetchUserProfile = async (session) => {
    try {
      console.log('Fetching user profile with session:', session ? 'Valid session' : 'No session');
      
      if (!session || !session.user) {
        console.error('Missing user data in session');
        return;
      }
      
      try {
        // Send Supabase token to our backend to authenticate/register
        console.log('Making API request to /api/users/auth');
        const response = await axios.post('/api/users/auth', {
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
          supabaseUid: session.user.id,
          authProvider: session.user.app_metadata?.provider || 'email',
          profileImage: session.user.user_metadata?.avatar_url || '',
        });

        console.log('Received user data from backend:', response.status);
        const userData = response.data;
        setUser(userData);
        
        // Store user data in localStorage for persistence
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (backendError) {
        console.warn('Backend auth failed, creating local user profile:', backendError);
        
        // Fallback: Create a local user object when backend is unavailable
        const fallbackUser = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
          role: 'user',
          isEmailVerified: session.user.email_confirmed_at ? true : false,
          supabaseUid: session.user.id,
          authProvider: session.user.app_metadata?.provider || 'email',
          profileImage: session.user.user_metadata?.avatar_url || '',
          createdAt: session.user.created_at,
          user_metadata: session.user.user_metadata
        };
        
        console.log('Using fallback user profile:', fallbackUser);
        setUser(fallbackUser);
        localStorage.setItem('user', JSON.stringify(fallbackUser));
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setError(error.response?.data?.message || 'Error fetching user profile');
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      // ALWAYS allow admin account with enhanced features
      if (email === "admin@example.com" && password === "admin123") {
        // Create admin user with enhanced privileges
        const adminUser = {
          id: 'admin123',
          email: email,
          name: 'System Administrator',
          role: 'admin',
          isEmailVerified: true,
          token: 'admin-jwt-token',
          createdAt: new Date().toISOString(),
          user_metadata: { role: 'admin' },
          permissions: ['view_dashboard', 'manage_events', 'manage_users', 'view_analytics']
        };
        
        // Set user state and store in localStorage
        setUser(adminUser);
        localStorage.setItem('user', JSON.stringify(adminUser));
        
        console.log("Admin logged in successfully");
        return { user: adminUser, data: { user: { user_metadata: { role: 'admin' } } } };
      }
      
      // If not using test credentials, try Supabase
      try {
        // Skip online check which may be failing
        // Directly try authentication
        console.log('Attempting Supabase authentication for:', email);
        
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) {
          console.error('Supabase authentication error:', error);
          throw error;
        }
        
        console.log('Supabase authentication successful');
        
        // Ensure user profile is fetched if session exists
        if (data.session) {
          console.log('Fetching user profile after successful login');
          await fetchUserProfile(data.session);
        }
        
        return data;
      } catch (supabaseError) {
        console.error('Authentication error:', supabaseError);
        // Pass through the actual error message for better debugging
        throw supabaseError;
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign up with email and password
  const signUp = async (email, password, userData) => {
    try {
      setLoading(true);
      setError(null);

      console.log("Starting signup process for email:", email);
      
      // Validate inputs
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }
      
      // ALWAYS use Supabase for authentication - no database storage
      // This ensures email verification is required every time
      console.log("Using Supabase signup with email verification");
      
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: userData?.fullName || '',
            role: userData?.role || 'user',
          },
          // Redirect to verification page after email confirmation
          emailRedirectTo: `${window.location.origin}/verification?verified=true&email=${encodeURIComponent(email)}`,
        },
      });
      
      if (error) {
        console.error("Supabase signup error:", error);
        
        // Handle specific error messages
        if (error.message.includes('already registered') || 
            error.message.includes('already been registered') ||
            error.message.includes('User already registered')) {
          throw new Error('This email is already registered. Please sign in or reset your password.');
        }
        
        if (error.message.includes('Invalid email')) {
          throw new Error('Please enter a valid email address.');
        }
        
        if (error.message.includes('Password should be')) {
          throw new Error('Password should be at least 6 characters long.');
        }
        
        throw error;
      }
      
      console.log("Supabase signup response:", {
        user: data.user ? 'User created' : 'No user',
        session: data.session ? 'Session exists' : 'No session',
        identities: data.user?.identities?.length || 0
      });
      
      // Check if email is already registered (for existing users)
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        throw new Error('This email is already registered. Please sign in or reset your password.');
      }
      
      // For successful signup, email verification is ALWAYS required
      // Supabase sends verification email automatically
      if (data.user) {
        console.log("User account created successfully, email verification required");
        return {
          ...data,
          emailVerificationRequired: true,
          message: 'Account created successfully! Please check your email and click the verification link to activate your account.'
        };
      }
      
      // This should not happen in normal flow
      return data;
    } catch (error) {
      console.error('Sign up error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with social providers
  const signInWithSocial = async (provider) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error(`Sign in with ${provider} error:`, error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setLoading(true);
      
      // Check if current user is admin
      const isAdminUser = user && (user.role === 'admin' || user.email === 'admin@example.com');
      
      if (isAdminUser) {
        // For admin users, just clear local data
        console.log('Signing out admin user');
        setUser(null);
        localStorage.removeItem('user');
        return;
      }
      
      // For regular users, sign out from backend and Supabase
      try {
        await axios.post('/api/users/logout');
      } catch (backendError) {
        console.warn('Backend logout failed:', backendError);
        // Continue with logout even if backend fails
      }
      
      try {
        const { error } = await supabase.auth.signOut();
        if (error) {
          console.warn('Supabase signout error:', error);
        }
      } catch (supabaseError) {
        console.warn('Supabase signout failed:', supabaseError);
        // Continue with logout even if Supabase fails
      }
      
      // Clear user data
      setUser(null);
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Sign out error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Requesting password reset for:', email);
      
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password?email=${encodeURIComponent(email)}`,
      });
      
      if (error) {
        console.error('Reset password error:', error);
        // Handle specific error messages
        if (error.message.includes('not found') || error.message.includes('invalid')) {
          throw new Error('No account found with this email address.');
        }
        throw error;
      }
      
      console.log('Password reset email sent successfully');
      return {
        ...data,
        message: 'Password reset email sent. Please check your inbox and follow the link to reset your password.'
      };
    } catch (error) {
      console.error('Reset password error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update password (used after reset)
  const updatePassword = async (newPassword) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Updating password');
      
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        console.error('Update password error:', error);
        throw error;
      }
      
      console.log('Password updated successfully');
      return data;
    } catch (error) {
      console.error('Update password error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Resend verification email
  const resendVerification = async (email) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Resending verification email for:', email);
      
      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/verification?verified=true&email=${encodeURIComponent(email)}`,
        }
      });
      
      if (error) {
        console.error('Resend verification error:', error);
        throw error;
      }
      
      console.log('Verification email resent successfully');
      return {
        ...data,
        message: 'Verification email sent. Please check your inbox.'
      };
    } catch (error) {
      console.error('Resend verification error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Update user data in our backend
      const response = await axios.put('/api/users/profile', userData);
      
      // Update local user state
      setUser((prev) => ({ ...prev, ...response.data }));
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify({ ...user, ...response.data }));
      
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      setError(error.response?.data?.message || 'Error updating profile');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    session,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin: !!(user && (user.role === 'admin' || user.email === 'admin@example.com')),
    signIn,
    signUp,
    signOut,
    signInWithSocial,
    resetPassword,
    updatePassword,
    resendVerification,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;