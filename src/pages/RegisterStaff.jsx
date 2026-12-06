import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import useAccount from '@/hooks/useAccount';
import { findByEmail } from '@/lib/portalAccount';
import NesaLogo from '../components/NesaLogo';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function RegisterStaff() {
  const dept = getActiveDepartment();
  const { user } = useAccount();
  const [form, setForm] = useState({ full_name: '', email: '', department: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (loading) return;
    setLoading(true);
    try {
      const email = user.email.trim().toLowerCase();
      const existing = await findByEmail('Staff', email);
      if (existing) {
        localStorage.setItem('nesa_staff_id', existing.id);
        window.location.href = createPageUrl('StaffDashboard');
        return;
      }
      const staff = await base44.entities.Staff.create({
        ...form, full_name: form.full_name.trim(), email,
        department: form.department.trim(), phone: form.phone.trim(),
        is_verified: true, association: dept.id,
      });
      localStorage.setItem('nesa_staff_id', staff.id);
      window.location.href = createPageUrl('StaffDashboard');
    } catch (e) {
      setError('Could not register your staff account. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-white">
      <header className="p-4 pt-safe flex items-center gap-3">
        <Link to={createPageUrl('Home')} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <NesaLogo size="sm" />
      </header>

      <div className="max-w-md mx-auto px-4 py-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-6">
            <div className="bg-blue-100 rounded-2xl p-3 w-fit mx-auto mb-3">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Staff Registration</h1>
            <p className="text-gray-500 text-sm mt-1">For CU {dept.courseName} department staff. Your staff profile is linked to the email you logged in with.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-blue-100 shadow-lg p-6 space-y-4">
            <div>
              <Label className="text-gray-700">Full Name *</Label>
              <Input required value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                placeholder="Dr. / Prof. / Mr. / Mrs." className="mt-1 rounded-xl h-11" />
            </div>
            <div>
              <Label className="text-gray-700">Email *</Label>
              <Input type="email" value={user?.email || ''} readOnly className="mt-1 rounded-xl h-11 bg-gray-50 text-gray-500" />
            </div>
            <div>
              <Label className="text-gray-700">Department</Label>
              <Input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                placeholder={`e.g. ${dept.courseName}`} className="mt-1 rounded-xl h-11" />
            </div>
            <div>
              <Label className="text-gray-700">Phone</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="Phone number" className="mt-1 rounded-xl h-11" />
            </div>
            <Button type="submit" disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 rounded-xl h-12 text-base">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register & Verify Email'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already registered?{' '}
            <Link to={createPageUrl('StaffSignIn')} className="text-blue-700 font-medium">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}