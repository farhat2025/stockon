import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    async function handleAuthCallback() {
      try {
        // Get the hash fragment from the URL
        const hashFragment = window.location.hash;

        if (hashFragment && hashFragment.length > 0) {
          // The session is automatically handled by Supabase
          // We just need to verify it worked and redirect
          const { data: { session }, error } = await supabase.auth.getSession();

          if (error) {
            console.error('Error getting session:', error.message);
            navigate('/auth?error=' + encodeURIComponent(error.message));
            return;
          }

          if (session) {
            // Successfully signed in, redirect to dashboard
            navigate('/');
            return;
          }
        }

        // If we get here, check if there's an error in the URL
        const params = new URLSearchParams(window.location.search);
        const error = params.get('error');
        const errorDescription = params.get('error_description');

        if (error) {
          navigate('/auth?error=' + encodeURIComponent(errorDescription || error));
          return;
        }

        // No session or error found, redirect to auth
        navigate('/auth');
      } catch (err) {
        console.error('Unexpected error in auth callback:', err);
        navigate('/auth?error=An unexpected error occurred');
      }
    }

    handleAuthCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
}
