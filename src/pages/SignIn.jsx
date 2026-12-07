import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import NesaLogo from '../components/NesaLogo';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, LogIn, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getActiveDepartment, associationScope } from '@/lib/activeDepartment';

export default function SignIn() {
  const dept = getActiveDepartment();
  const [regNo, setRegNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Each department has its own student database
    const students = await base44.entities.Student.filter({ reg_no: regNo.trim(), ...associationScope(dept.id) });

    if (students.length === 0) {
      setError(`No ${dept.shortCode} account found with this registration number. Please register first.`);
      setLoading(false);
      return;
    }

    const student = students[0];

    // Block access from November of graduation year
    if (student.graduation_year) {
      const gradYear = parseInt(student.graduation_year, 10);
      if (new Date() >= new Date(gradYear, 10, 1)) {
        setError(`Your access expired in November ${gradYear} upon graduation. Please contact ${dept.shortCode} if you believe this is an error.`);
        setLoading(false);
        return;
      }
    }

    localStorage.setItem('nesa_student_id', student.id);
    window.location.href = createPageUrl('StudentDashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 flex flex-col">
      <header className="p-4 pt-safe">
        <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
      </header>

      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <NesaLogo size="lg" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">Welcome Back</h1>
            <p className="text-gray-500 mt-1">Sign in with your registration number</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-lg p-6 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm rounded-xl p-3 border border-red-100">{error}</div>
            )}

            <div>
              <Label className="text-gray-700 dark:text-gray-300">Registration Number</Label>
              <Input required value={regNo} onChange={(e) => setRegNo(e.target.value)}
                placeholder="e.g. 2201860" className="mt-1 rounded-xl h-12 border-gray-200 text-base" />
            </div>

            <Button type="submit" disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl h-12 text-base shadow-lg shadow-emerald-200 dark:shadow-none">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (<><LogIn className="w-5 h-5 mr-2" />Sign In</>)}
            </Button>

            <p className="text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <Link to={createPageUrl('Register')} className="text-emerald-700 font-medium hover:underline">Register</Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}