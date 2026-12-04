import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Receipt, Users, MessageSquare, Building2 } from 'lucide-react';
import NesaLogo from '@/components/NesaLogo';
import ThemeToggle from '@/components/ThemeToggle';
import DepartmentPortalLinks from './DepartmentPortalLinks';

const FEATURES = [
  { icon: Shield, title: 'Secure Payments', desc: 'Bank transfer with proof verification' },
  { icon: Receipt, title: 'Instant Receipts', desc: 'Auto-generated downloadable receipts' },
  { icon: Users, title: 'Executive Portal', desc: 'Tools for your association executives' },
  { icon: MessageSquare, title: 'Feedback Portal', desc: 'Send suggestions to your executives' },
];

// Themed portal home for NUASA, CUPSA and future departments
export default function DepartmentHub({ department, onSwitchDepartment }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      <header className="sticky top-0 pt-safe bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-emerald-100 dark:border-gray-800 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <NesaLogo size="sm" />
            <button type="button" onClick={onSwitchDepartment}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              <Building2 className="w-3 h-3" />
              <span className="hidden sm:inline">Covenant Univ ·</span> {department.shortCode}
              <span className="underline ml-0.5">Switch</span>
            </button>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 pt-16 pb-16 md:pt-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Users className="w-4 h-4" /> Covenant University · {department.associationName}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 leading-tight mb-4">
            {department.shortCode} Dues & Receipts,<br /><span className="text-emerald-700">Made Simple.</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto mb-8">{department.description}</p>
          <DepartmentPortalLinks />
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FEATURES.map(f => (
          <div key={f.title} className="rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-300 p-6">
            <f.icon className="w-8 h-8 mb-3" />
            <h3 className="font-bold text-lg mb-1">{f.title}</h3>
            <p className="text-sm opacity-70">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-8 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} {department.hubName} · {department.associationName}</p>
        <p className="mt-1">Covenant University · {department.courseName} Department</p>
      </footer>
    </div>
  );
}