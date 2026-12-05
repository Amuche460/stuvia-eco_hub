import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import useAccount from '@/hooks/useAccount';

// Pages that need a signed-in account wait for it here; logged-out visitors go to the login page.
export default function AccountGate({ required, children }) {
  const { loading, user } = useAccount();

  useEffect(() => {
    if (required && !loading && !user) {
      const returnTo = window.location.pathname + window.location.search;
      window.location.href = `/login?returnTo=${encodeURIComponent(returnTo)}`;
    }
  }, [required, loading, user]);

  if (required && (loading || !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }
  return children;
}