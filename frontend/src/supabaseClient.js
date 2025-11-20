import { createClient } from '@supabase/supabase-js';

// Use environment variables (with fallback to hardcoded values for safety)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://yrzaxeehoiiyvdgwlzpd.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlyemF4ZWVob2lpeXZkZ3dsenBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2MDMwMTQsImV4cCI6MjA3NTE3OTAxNH0.nAPssbE9jPqOdcEyd06BCuZoxDNduOsxEYvwWdh3yhk';

console.log('Initializing Supabase client with:', { 
  url: supabaseUrl,
  keyLength: supabaseAnonKey ? supabaseAnonKey.length : 0
});

// Create Supabase client with better configuration for email verification
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Log connection status
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Supabase auth state changed:', event, session ? 'Session exists' : 'No session');
  
  // Handle email verification in URL
  if (event === 'SIGNED_IN' && window.location.hash.includes('access_token')) {
    console.log('User signed in via email verification');
  }
});

// Export a mock auth function for testing
export const getMockUser = () => {
  return {
    id: '123456',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user',
    isEmailVerified: true,
    token: 'mock-jwt-token'
  };
};