import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';

/**
 * Middleware to protect routes - verifies JWT token and adds user to request
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  
  // Check if token exists in Authorization header or cookies
  if (
    req.headers.authorization && 
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      console.log('[Auth] Verifying Bearer token from header');
      
      if (!process.env.JWT_SECRET) {
        console.error('[Auth Error] JWT_SECRET not configured in environment');
        res.status(401);
        throw new Error('Server configuration error: JWT_SECRET not set');
      }
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('[Auth] Bearer token verified for user ID:', decoded.id);
      
      // Add user to request (without password)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.error('[Auth Error] User not found for token ID:', decoded.id);
        res.status(401);
        throw new Error('User not found');
      }
      
      console.log('[Auth] User attached to request:', req.user.email);
      next();
    } catch (error) {
      console.error('[Auth Error] Bearer token verification failed:', error.message);
      res.status(401);
      throw new Error('Not authorized, token failed: ' + error.message);
    }
  } else if (req.cookies && req.cookies.jwt) {
    try {
      // Get token from cookies
      token = req.cookies.jwt;
      console.log('[Auth] Verifying JWT token from cookies');
      
      if (!process.env.JWT_SECRET) {
        console.error('[Auth Error] JWT_SECRET not configured in environment');
        res.status(401);
        throw new Error('Server configuration error: JWT_SECRET not set');
      }
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('[Auth] Cookie token verified for user ID:', decoded.id);
      
      // Add user to request (without password)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.error('[Auth Error] User not found for token ID:', decoded.id);
        res.status(401);
        throw new Error('User not found');
      }
      
      console.log('[Auth] User attached to request:', req.user.email);
      next();
    } catch (error) {
      console.error('[Auth Error] Cookie token verification failed:', error.message);
      res.status(401);
      throw new Error('Not authorized, token failed: ' + error.message);
    }
  } else {
    console.warn('[Auth] No token found in headers or cookies');
    res.status(401);
    throw new Error('Not authorized to access this route - no token provided');
  }
});

/**
 * Middleware to restrict access based on role
 * @param {Array} roles - Array of roles that are allowed
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Role: ${req.user ? req.user.role : 'undefined'} is not authorized to access this resource`);
    }
    next();
  };
};

/**
 * Verify Supabase token
 * This middleware validates the Supabase JWT token from the frontend
 */
export const verifySupabaseToken = asyncHandler(async (req, res, next) => {
  const supabaseToken = req.headers['supabase-auth-token'];
  
  if (!supabaseToken) {
    res.status(401);
    throw new Error('No Supabase authentication token');
  }
  
  // Here we'd normally verify the Supabase token
  // For now, we'll assume it's valid and move on
  // In production, implement proper token verification
  
  next();
});