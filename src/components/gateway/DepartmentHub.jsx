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

      <section className="relative max-w-6xl mx-auto px-4 pt-16 pb-16 md:pt-24 text-center">
        <motion.div aria-hidden className="pointer-events-none absolute -top-10 -left-10 w-56 h-56 rounded-full bg-spark-400/30 blur-3xl"
          animate={{ y: [0, 20, 0], x: [0, 15, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-20 -right-10 w-64 h-64 rounded-full bg-emerald-400/30 blur-3xl"
          animate={{ y: [0, -20, 0], x: [0, -15, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
        <div className="relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 bg-spark-100 text-emerald-800 border border-spark-300 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            <Users className="w-4 h-4" /> Covenant University · {department.associationName}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 leading-tight mb-4">
            {department.shortCode} Dues & Receipts,<br />
            <span className="bg-gradient-to-r from-emerald-700 via-emerald-500 to-spark-500 bg-clip-text text-transparent">Made Simple.</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto mb-8">{department.description}</p>
          <DepartmentPortalLinks />
        </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FEATURES.map((f, i) => (
          <motion.div key={f.title} whileHover={{ y: -6, rotate: i % 2 ? 1 : -1 }} whileTap={{ scale: 0.97 }}
            className={`rounded-2xl p-6 text-white shadow-lg cursor-default ${i % 2
              ? 'bg-gradient-to-br from-spark-400 to-spark-600 shadow-spark-400/40'
              : 'bg-gradient-to-br from-emerald-600 to-emerald-800 shadow-emerald-500/40'}`}>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-3">
              <f.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-1">{f.title}</h3>
            <p className="text-sm text-white/85">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-8 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} {department.hubName} · {department.associationName}</p>
        <p className="mt-1">Covenant University · {department.courseName} Department</p>
      </footer>
    </div>
  );
}