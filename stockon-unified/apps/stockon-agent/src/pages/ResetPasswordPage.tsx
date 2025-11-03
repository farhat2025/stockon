import React from 'react';
import { ResetPasswordForm } from '../components/auth/ResetPasswordForm';

export function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <ResetPasswordForm />
    </div>
  );
}
