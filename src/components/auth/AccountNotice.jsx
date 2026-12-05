import React from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/portalAccount';

// A message for a signed-in account that can't enter this portal, with a way to switch accounts.
export default function AccountNotice({ email, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 space-y-4 text-center">
      <div className="text-sm text-gray-700 leading-relaxed">{children}</div>
      <p className="text-xs text-gray-400">Signed in as {email}</p>
      <Button variant="outline" onClick={signOut} className="w-full rounded-xl h-11 font-bold">
        Use a different account
      </Button>
    </div>
  );
}