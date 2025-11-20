import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from './supabaseClient';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';

// Components
import AuthNavigation from './components/AuthNavigation';
import EmailVerificationPage from './pages/EmailVerificationPage';
import BookingPage from './pages/BookingPage';
import BookingSuccessPage from './pages/BookingSuccessPage';
import UserBookingsPage from './pages/UserBookingsPage';
import BookingDetailsPage from './pages/BookingDetailsPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { EmailVerificationRequired } from './components/ProtectedRoute';

// Admin Components
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersManagement from './pages/admin/AdminUsersManagement';
import AdminEventsManagement from './pages/admin/AdminEventsManagement';
import AdminPaymentsManagement from './pages/admin/AdminPaymentsManagement';
import AdminCreateEventPage from './pages/admin/AdminCreateEventPageWorking';

// Contact Page
import ContactPage from './pages/ContactPage';

// Event Pages
import EventDetailPage from './pages/events/EventDetailPage';

// Test Pages
import BookingTestPage from './pages/BookingTestPage';

// Complete working HomePage with all features
function CompleteHomePage() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalOrganizers: 0,
    totalAttendees: 0,
    upcomingEvents: 0,
  });

  useEffect(() => {
    setTimeout(() => {
      setStats({
        totalEvents: 865,
        totalOrganizers: 145,
        totalAttendees: 75000,
        upcomingEvents: 258,
      });
    }, 1000);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            EventTickets
          </Link>
          <AuthNavigation />
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-900/40 to-orange-900/40"></div>
        <div
          className="h-screen bg-cover bg-center relative"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1501612780327-45045538702b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`
          }}
        >
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="relative z-10 h-full flex items-center justify-center text-center px-6">
            <div className="max-w-4xl">
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                Discover Amazing
                <span className="block bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                  Events
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Find and book tickets for concerts, conferences, festivals, and more. Your next unforgettable experience awaits.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/events"
                  className="bg-red-600 hover:bg-red-700 px-8 py-4 rounded-xl text-lg font-semibold transition-all transform hover:scale-105"
                >
                  Explore Events
                </Link>
                <Link
                  to="/register"
                  className="border-2 border-white hover:bg-white hover:text-black px-8 py-4 rounded-xl text-lg font-semibold transition-all"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold text-red-500 mb-2">
                {stats.totalEvents.toLocaleString()}
              </div>
              <div className="text-gray-300">Total Events</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-orange-500 mb-2">
                {stats.totalOrganizers.toLocaleString()}
              </div>
              <div className="text-gray-300">Organizers</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-red-500 mb-2">
                {stats.totalAttendees.toLocaleString()}+
              </div>
              <div className="text-gray-300">Happy Attendees</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-orange-500 mb-2">
                {stats.upcomingEvents.toLocaleString()}
              </div>
              <div className="text-gray-300">Upcoming Events</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Featured Events
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Don't miss these amazing upcoming events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Tech Summit 2025",
                date: "Feb 15, 2025",
                location: "San Francisco, CA",
                price: "₹23999",
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500"
              },
              {
                title: "Music Festival",
                date: "Mar 20, 2025", 
                location: "Austin, TX",
                price: "₹7120",
                image: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=500"
              },
              {
                title: "Food & Wine Expo",
                date: "Apr 10, 2025",
                location: "New York, NY", 
                price: "₹5200",
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500"
              }
            ].map((event, index) => (
              <div key={index} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-red-500 transition-all transform hover:scale-105">
                <img src={event.image} alt={event.title} className="w-full h-48 object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                  <div className="flex items-center text-gray-400 mb-2">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" />
                    </svg>
                    {event.date}
                  </div>
                  <div className="flex items-center text-gray-400 mb-4">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                    {event.location}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-red-500">{event.price}</span>
                    <Link to="/events" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Event Categories
            </h2>
            <p className="text-xl text-gray-400">
              Find events that match your interests
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Music", icon: "🎵", count: "245 events" },
              { name: "Technology", icon: "💻", count: "156 events" },
              { name: "Food & Drink", icon: "🍷", count: "123 events" },
              { name: "Arts & Crafts", icon: "🎨", count: "89 events" },
              { name: "Sports", icon: "⚽", count: "201 events" },
              { name: "Business", icon: "💼", count: "167 events" },
              { name: "Health", icon: "🏥", count: "78 events" },
              { name: "Education", icon: "📚", count: "134 events" }
            ].map((category, index) => (
              <Link
                key={index}
                to="/events"
                className="bg-black border border-gray-800 hover:border-red-500 rounded-xl p-6 text-center transition-all transform hover:scale-105"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="text-lg font-semibold mb-1">{category.name}</h3>
                <p className="text-gray-400 text-sm">{category.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-gradient-to-r from-red-900/20 to-orange-900/20 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Never Miss an Event
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter and be the first to know about upcoming events, exclusive deals, and special offers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
              />
              <button className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                EventTickets
              </Link>
              <p className="text-gray-400 mt-4">
                Your premier destination for discovering and booking amazing events.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/events" className="hover:text-white transition-colors">Browse Events</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Categories</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/events" className="hover:text-white transition-colors">Music</Link></li>
                <li><Link to="/events" className="hover:text-white transition-colors">Technology</Link></li>
                <li><Link to="/events" className="hover:text-white transition-colors">Sports</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 EventTickets. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Complete Login Page with Supabase integration
function CompleteLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signIn } = useAuth();
  const { showSuccess, showError } = useToast();
  
  // Get the return URL from location state, default based on user role
  const getDefaultRedirect = () => {
    // If user is admin, go to admin dashboard
    if (email === 'admin@example.com' || user?.role === 'admin') {
      return '/admin';
    }
    return '/events';
  };
  
  const returnTo = location.state?.from?.pathname || getDefaultRedirect();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirectPath = user.role === 'admin' ? '/admin' : returnTo;
      navigate(redirectPath);
    }
  }, [user, navigate, returnTo]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      console.log('Attempting login with:', email);
      const result = await signIn(email, password);
      
      console.log('Login result:', result);
      showSuccess('Welcome back!');
      
      // Determine redirect based on user role or email
      let redirectPath = '/events'; // default
      
      if (email === 'admin@example.com') {
        redirectPath = '/admin';
      } else if (result?.user?.role === 'admin') {
        redirectPath = '/admin';
      } else {
        redirectPath = returnTo;
      }
      
      console.log('Redirecting to:', redirectPath);
      navigate(redirectPath);
    } catch (err) {
      console.error('Login error:', err);
      const errorMsg = err.message || 'An unexpected error occurred. Please try again.';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${returnTo}`
        }
      });
      
      if (error) {
        setError('Google sign-in failed. Please try again.');
        showError('Google sign-in failed. Please try again.');
        console.error('Google login error:', error);
      }
    } catch (err) {
      setError('An unexpected error occurred with Google sign-in.');
      showError('An unexpected error occurred with Google sign-in.');
      console.error('Google login error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            EventTickets
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">
            Welcome Back
          </h2>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full mt-4 flex items-center justify-center px-6 py-3 border border-gray-600 rounded-lg text-white hover:bg-gray-800 transition-colors"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-red-500 hover:text-red-400 transition-colors">
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Complete Register Page with Supabase integration
function CompleteRegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signUp } = useAuth();
  const { showSuccess, showError } = useToast();
  
  // Get the return URL from location state
  const returnTo = location.state?.from?.pathname || '/events';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate(returnTo);
    }
  }, [user, navigate, returnTo]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      showError('Passwords do not match');
      setLoading(false);
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      showError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }
    
    try {
      const userData = {
        fullName: `${formData.firstName} ${formData.lastName}`.trim(),
        firstName: formData.firstName,
        lastName: formData.lastName
      };
      
      const result = await signUp(formData.email, formData.password, userData);
      
      if (result.emailVerificationRequired) {
        setSuccess(result.message || 'Registration successful! Please check your email and click the verification link to activate your account.');
        showSuccess('Please check your email for verification link');
        
        // Clear form
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          firstName: '',
          lastName: ''
        });
        
        // Don't redirect immediately, let user read the message
        setTimeout(() => {
          navigate('/login', { state: { from: location.state?.from } });
        }, 4000);
      } else {
        showSuccess('Registration successful! You are now logged in.');
        navigate(returnTo);
      }
    } catch (err) {
      console.error('Registration error:', err);
      const errorMsg = err.message || 'An unexpected error occurred. Please try again.';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/events`
        }
      });
      
      if (error) {
        setError('Google sign-up failed. Please try again.');
        console.error('Google signup error:', error);
      }
    } catch (err) {
      setError('An unexpected error occurred with Google sign-up.');
      console.error('Google signup error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            EventTickets
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">
            Create Account
          </h2>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-4">
              {success}
            </div>
          )}
          
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-2">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                  placeholder="First name"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                  placeholder="Last name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                placeholder="Choose a password"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignup}
              className="w-full mt-4 flex items-center justify-center px-6 py-3 border border-gray-600 rounded-lg text-white hover:bg-gray-800 transition-colors"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-red-500 hover:text-red-400 transition-colors">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Complete Events Page with authentication
function CompleteEventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    searchTerm: ''
  });

  useEffect(() => {
    // Get admin events from localStorage
    const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
    console.log('📦 CompleteEventsPage - Admin events from localStorage:', adminEvents);
    
    // Simulate fetching events and combine with admin events
    setTimeout(() => {
      const staticEvents = [
        {
          _id: "1",
          title: "Tech Conference 2025",
          description: "Join us for a full day of tech talks, networking, and innovation showcases.",
          location: { city: "San Francisco", state: "CA" },
          date: new Date("2025-02-15"),
          price: { min: 299, max: 599 },
          category: "Technology",
          image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500",
          organizer: { name: "TechEvents Inc" },
          availableTickets: 150
        },
        {
          _id: "2",
          title: "Music Festival 2025",
          description: "Experience amazing live music from top artists across multiple genres.",
          location: { city: "Austin", state: "TX" },
          date: new Date("2025-03-20"),
          price: { min: 89, max: 249 },
          category: "Music",
          image: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=500",
          organizer: { name: "Music World" },
          availableTickets: 2000
        },
        {
          _id: "3",
          title: "Food & Wine Expo",
          description: "Taste the finest cuisines and wines from around the world.",
          location: { city: "New York", state: "NY" },
          date: new Date("2025-04-10"),
          price: { min: 65, max: 125 },
          category: "Food & Drink",
          image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500",
          organizer: { name: "Culinary Events" },
          availableTickets: 300
        },
        {
          _id: "4",
          title: "Art & Design Workshop",
          description: "Learn from professional artists and designers in hands-on workshops.",
          location: { city: "Los Angeles", state: "CA" },
          date: new Date("2025-05-05"),
          price: { min: 45, max: 95 },
          category: "Arts & Crafts",
          image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500",
          organizer: { name: "Creative Studios" },
          availableTickets: 80
        },
        {
          _id: "5",
          title: "Business Summit 2025",
          description: "Network with industry leaders and learn about the latest business trends.",
          location: { city: "Chicago", state: "IL" },
          date: new Date("2025-06-15"),
          price: { min: 199, max: 399 },
          category: "Business",
          image: "https://images.unsplash.com/photo-1561489413-985468486771?w=500",
          organizer: { name: "Business Network" },
          availableTickets: 500
        },
        {
          _id: "6",
          title: "Sports Championship",
          description: "Watch the most exciting sports competition of the year.",
          location: { city: "Miami", state: "FL" },
          date: new Date("2025-07-20"),
          price: { min: 75, max: 350 },
          category: "Sports",
          image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500",
          organizer: { name: "Sports League" },
          availableTickets: 15000
        }
      ];
      
      // Convert admin events to compatible format
      const compatibleAdminEvents = adminEvents.map(event => ({
        _id: event._id,
        title: event.title,
        description: event.description,
        location: { 
          city: event.location?.city || event.venue || "Admin Location",
          state: event.location?.state || "Admin State"
        },
        date: new Date(event.eventDate || event.date),
        price: { 
          min: event.ticketPrice || 0, 
          max: event.ticketPrice || 0 
        },
        category: event.category || "Admin Created",
        image: event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500",
        organizer: { name: "Admin" },
        availableTickets: 100,
        isAdminCreated: true
      }));
      
      // Combine static events with admin events
      const allEvents = [...staticEvents, ...compatibleAdminEvents];
      console.log('✅ CompleteEventsPage - Combined events:', allEvents.length, 'total events');
      console.log('👑 CompleteEventsPage - Admin events:', compatibleAdminEvents.length, 'admin events');
      
      setEvents(allEvents);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesCategory = !filters.category || event.category === filters.category;
    const matchesLocation = !filters.location || 
      event.location.city.toLowerCase().includes(filters.location.toLowerCase()) ||
      event.location.state.toLowerCase().includes(filters.location.toLowerCase());
    const matchesSearch = !filters.searchTerm || 
      event.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    return matchesCategory && matchesLocation && matchesSearch;
  });

  const categories = ["Technology", "Music", "Food & Drink", "Arts & Crafts", "Business", "Sports"];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            EventTickets
          </Link>
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
            <Link to="/events" className="text-red-400 font-semibold">Events</Link>
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-300">Welcome, {user.email}</span>
                <button 
                  onClick={() => supabase.auth.signOut()}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="border border-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Page Header */}
      <section className="bg-gradient-to-r from-red-900/20 to-orange-900/20 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-4xl md:text-6xl font-bold">
              Discover Amazing 
              <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                Events
              </span>
            </h1>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              🔄 Refresh Events
            </button>
          </div>
          <p className="text-xl text-gray-300 max-w-2xl">
            Find and book tickets for the best events in your area. From concerts to conferences, we have something for everyone.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search Events</label>
              <input
                type="text"
                placeholder="Search by title or description..."
                value={filters.searchTerm}
                onChange={(e) => setFilters({...filters, searchTerm: e.target.value})}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
              />
            </div>
            
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
              <input
                type="text"
                placeholder="City or State"
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:border-red-500 focus:outline-none"
              />
            </div>
            
            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ category: '', location: '', searchTerm: '' })}
                className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Found {filteredEvents.length} Events</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
                  <div key={event._id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-red-500 transition-colors">
                    <div className="relative">
                      <img 
                        src={event.image} 
                        alt={event.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4 bg-black/70 px-3 py-1 rounded-full text-sm">
                        {event.category}
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                      <p className="text-gray-400 mb-4 line-clamp-2">{event.description}</p>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-gray-300">
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" />
                          </svg>
                          {event.date.toLocaleDateString()}
                        </div>
                        
                        <div className="flex items-center text-gray-300">
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" />
                          </svg>
                          {event.location.city}, {event.location.state}
                        </div>
                        
                        <div className="flex items-center text-gray-300">
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {event.availableTickets} tickets available
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-2xl font-bold text-red-500">
                            ₹{event.price.min}
                          </span>
                          {event.price.max > event.price.min && (
                            <span className="text-gray-400 ml-1"> - ₹{event.price.max}</span>
                          )}
                        </div>
                        
                        <button
                          onClick={() => {
                            if (!user) {
                              navigate('/login', { state: { from: { pathname: `/booking/${event._id}` } } });
                            } else {
                              navigate(`/booking/${event._id}`);
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg transition-colors font-semibold"
                        >
                          {user ? 'Book Now' : 'Sign In to Book'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/" element={<CompleteHomePage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/events" element={<CompleteEventsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<CompleteLoginPage />} />
              <Route path="/register" element={<CompleteRegisterPage />} />
              <Route path="/verify-email" element={<EmailVerificationPage />} />
              <Route path="/verify-email-required" element={<EmailVerificationRequired />} />
              <Route path="/booking/:eventId" element={<BookingPage />} />
              <Route path="/booking-success" element={<BookingSuccessPage />} />
              <Route path="/user/bookings" element={<UserBookingsPage />} />
              <Route path="/user/bookings/:bookingId" element={<BookingDetailsPage />} />
              
              {/* Test Routes */}
              <Route path="/booking-test" element={<BookingTestPage />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsersManagement />} />
              <Route path="/admin/events" element={<AdminEventsManagement />} />
              <Route path="/admin/events/create" element={<AdminCreateEventPage />} />
              <Route path="/test" element={<AdminCreateEventPage />} />
              <Route path="/admin/payments" element={<AdminPaymentsManagement />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              
              <Route path="*" element={<CompleteHomePage />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}

export default App;