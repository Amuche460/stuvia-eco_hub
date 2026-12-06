import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import NesaLogo from '../components/NesaLogo';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import MobileSelect from '@/components/MobileSelect';
import { UserPlus, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getActiveDepartment, isMatricAllowed, matricRuleText, associationScope } from '@/lib/activeDepartment';

const LEVEL_OPTIONS = [
  { value: '100', label: '100 Level' },
  { value: '200', label: '200 Level' },
  { value: '300', label: '300 Level' },
  { value: '400', label: '400 Level' },
];

export default function Register() {
  const dept = getActiveDepartment();
  const [form, setForm] = useState({
    full_name: '', reg_no: '', matric_no: '', level: '', email: '', date_of_birth: '', graduation_year: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate matric number if provided, against the department's matric codes
    if (form.matric_no && !isMatricAllowed(dept, form.matric_no)) {
      setError(`Not authorized. This portal is only for ${dept.courseName} students. ${matricRuleText(dept)}`);
      setLoading(false);
      return;
    }

    // Check if reg_no already exists
    const existing = await base44.entities.Student.filter({ reg_no: form.reg_no, ...associationScope(dept.id) });
    if (existing.length > 0) {
      setError('A student with this registration number already exists. Please sign in instead.');
      setLoading(false);
      return;
    }

    const student = await base44.entities.Student.create({
      ...form,
      registration_level: form.level,
      is_verified: true,
      association: dept.id,
    });

    localStorage.setItem('nesa_student_id', student.id);

    // Send welcome email asynchronously — don't block redirect
    base44.integrations.Core.SendEmail({
      to: form.email,
      subject: `🎉 Welcome to ${dept.shortCode} Portal!`,
      body: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; background: #f0fdf4; border-radius: 16px; padding: 32px; text-align: center;">
          <h2 style="color: #1a6b62;">Welcome to ${dept.shortCode}, ${form.full_name.split(' ')[0]}! 🎉</h2>
          <p style="color: #374151; font-size: 15px; line-height: 1.6;">You've successfully registered on the ${dept.shortCode} Portal.</p>
          <div style="background: #fff; border-radius: 12px; padding: 16px; margin: 20px 0; border: 1px solid #d1fae5;">
            <p style="margin: 0; color: #555; font-size: 13px;">Your Sign-In Credential</p>
            <p style="margin: 8px 0 0; font-size: 22px; font-weight: bold; color: #1a6b62; font-family: monospace; letter-spacing: 2px;">${form.reg_no}</p>
            <p style="margin: 4px 0 0; color: #888; font-size: 12px;">Keep your registration number safe — you'll need it to sign in.</p>
          </div>
          <p style="color: #6b7280; font-size: 13px;">${dept.associationName} · Covenant University</p>
        </div>
      `
    });

    window.location.href = createPageUrl('StudentDashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white flex flex-col">
      <header className="p-4 pt-safe">
        <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
      </header>

      <div className="flex-1 flex items-start justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <NesaLogo size="lg" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mt-4">Create Your Account</h1>
            <p className="text-gray-500 mt-1">Register as a {dept.shortCode} member</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-emerald-100 shadow-lg p-6 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm rounded-xl p-3 border border-red-100">
                {error}
              </div>
            )}

            <div>
              <Label className="text-gray-700">Full Name *</Label>
              <Input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="John Doe"
                className="mt-1 rounded-xl h-11 border-gray-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-gray-700">Reg Number *</Label>
                <Input
                  required
                  value={form.reg_no}
                  onChange={(e) => setForm({ ...form, reg_no: e.target.value })}
                  placeholder="e.g. 2201860"
                  className="mt-1 rounded-xl h-11 border-gray-200"
                />
              </div>
              <div>
                <Label className="text-gray-700">Matric Number</Label>
                <Input
                  value={form.matric_no}
                  onChange={(e) => setForm({ ...form, matric_no: e.target.value })}
                  placeholder="Optional for 100L"
                  className="mt-1 rounded-xl h-11 border-gray-200"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-700">Level *</Label>
              <MobileSelect
                value={form.level}
                onValueChange={(v) => setForm({ ...form, level: v })}
                placeholder="Select your level"
                options={LEVEL_OPTIONS}
                triggerClassName="mt-1 rounded-xl h-11 border-gray-200"
              />
            </div>

            <div>
              <Label className="text-gray-700">Email *</Label>
              <Input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="your@email.com"
                className="mt-1 rounded-xl h-11 border-gray-200"
              />
            </div>

            <div>
              <Label className="text-gray-700">Date of Birth *</Label>
              <Input
                required
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                className="mt-1 rounded-xl h-11 border-gray-200"
              />
            </div>

            <div>
              <Label className="text-gray-700">Graduation Year *</Label>
              <Input
                required
                value={form.graduation_year}
                onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
                placeholder="e.g. 2027"
                className="mt-1 rounded-xl h-11 border-gray-200"
                maxLength={4}
                pattern="\d{4}"
              />
              <p className="text-xs text-gray-400 mt-1">The year you expect to graduate</p>
            </div>

            <Button
              type="submit"
              disabled={loading || !form.level || !form.graduation_year}
              className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl h-12 text-base shadow-lg shadow-emerald-200"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <UserPlus className="w-5 h-5 mr-2" />
                  Register
                </>
              )}
            </Button>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link to={createPageUrl('SignIn')} className="text-emerald-700 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}