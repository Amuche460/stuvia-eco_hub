import React from 'react';
import { Button } from '@/components/ui/button';
import { LogIn, UserPlus } from 'lucide-react';

export default function LoginPrompt({ returnTo, message }) {
  const query = `?returnTo=${encodeURIComponent(returnTo)}`;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 space-y-3">
      <p className="text-sm text-gray-600 text-center leading-relaxed">{message}</p>
      <Button asChild className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl h-12 text-base font-bold">
        <a href={`/login${query}`}><LogIn className="w-5 h-5 mr-2" /> Log in</a>
      </Button>
      <Button asChild variant="outline" className="w-full rounded-xl h-12 text-base font-bold">
        <a href={`/register${query}`}><UserPlus className="w-5 h-5 mr-2" /> Create an account</a>
      </Button>
    </div>
  );
}