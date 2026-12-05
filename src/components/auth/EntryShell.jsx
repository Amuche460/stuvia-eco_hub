import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { createPageUrl } from '@/utils';
import NesaLogo from '@/components/NesaLogo';

const ACCENTS = {
  emerald: { page: 'from-emerald-50', icon: 'bg-emerald-100 text-emerald-600' },
  purple: { page: 'from-purple-50', icon: 'bg-purple-100 text-purple-600' },
  blue: { page: 'from-blue-50', icon: 'bg-blue-100 text-blue-600' },
};

export function EntrySpinner() {
  return <div className="flex justify-center py-10"><Loader2 className="w-7 h-7 animate-spin text-emerald-600" /></div>;
}

export default function EntryShell({ accent = 'emerald', icon: Icon, title, subtitle, children }) {
  const a = ACCENTS[accent];
  return (
    <div className={`min-h-screen bg-gradient-to-b ${a.page} via-white to-white flex items-center justify-center px-4 py-10`}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <NesaLogo size="md" />
          <div className={`rounded-2xl p-3 w-fit mx-auto mt-4 mb-3 ${a.icon}`}><Icon className="w-6 h-6" /></div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
        </div>
        {children}
        <div className="text-center mt-4">
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600">
            <ArrowLeft className="w-3 h-3" /> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}