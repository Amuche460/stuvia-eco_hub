import React, { useState } from 'react';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import MobileSelect from '@/components/MobileSelect';
import { UserPlus, Loader2 } from 'lucide-react';
import { getActiveDepartment, isMatricAllowed, matricRuleText, associationScope } from '@/lib/activeDepartment';

const LEVEL_OPTIONS = ['100', '200', '300', '400'].map(v => ({ value: v, label: `${v} Level` }));

// First-time NESA profile for a signed-in account with no student record yet.
export default function StudentProfileForm({ email }) {
  const dept = getActiveDepartment();
  const [form, setForm] = useState({ full_name: '', reg_no: '', matric_no: '', level: '', date_of_birth: '', graduation_year: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.matric_no && !isMatricAllowed(dept, form.matric_no)) {
      setError(`Not authorized. This portal is only for ${dept.courseName} students. ${matricRuleText(dept)}`);
      return;
    }
    setLoading(true);
    const existing = await base44.entities.Student.filter({ reg_no: form.reg_no.trim(), ...associationScope(dept.id) });
    if (existing.length > 0) {
      setError(`This registration number is already on record under a different email. Ask a ${dept.shortCode} executive to update the email on your record, then log in with that email.`);
      setLoading(false);
      return;
    }
    const student = await base44.entities.Student.create({
      ...form, reg_no: form.reg_no.trim(), email, registration_level: form.level, is_verified: true, association: dept.id,
    });
    localStorage.setItem('nesa_student_id', student.id);
    base44.integrations.Core.SendEmail({
      to: email,
      subject: `Welcome to ${dept.shortCode} Portal!`,
      body: `<div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; background: #f0fdf4; border-radius: 16px; padding: 32px; text-align: center;">
        <h2 style="color: #1a6b62;">Welcome to ${dept.shortCode}, ${form.full_name.split(' ')[0]}!</h2>
        <p style="color: #374151; font-size: 15px; line-height: 1.6;">You've successfully registered on the ${dept.shortCode} Portal. Log in any time with <b>${email}</b> and your password.</p>
        <p style="color: #6b7280; font-size: 13px;">${dept.associationName} · Covenant University</p>
      </div>`,
    });
    window.location.href = createPageUrl('StudentDashboard');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-emerald-100 shadow-lg p-6 space-y-4">
      <p className="text-sm text-gray-600">Almost done. Tell us about yourself to finish setting up your NESA profile.</p>
      {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl p-3 border border-red-100">{error}</div>}
      <div><Label className="text-gray-700">Full Name *</Label>
        <Input required value={form.full_name} onChange={set('full_name')} placeholder="John Doe" className="mt-1 rounded-xl h-11" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label className="text-gray-700">Reg Number *</Label>
          <Input required value={form.reg_no} onChange={set('reg_no')} placeholder="e.g. 2201860" className="mt-1 rounded-xl h-11" /></div>
        <div><Label className="text-gray-700">Matric Number</Label>
          <Input value={form.matric_no} onChange={set('matric_no')} placeholder="Optional for 100L" className="mt-1 rounded-xl h-11" /></div>
      </div>
      <div><Label className="text-gray-700">Level *</Label>
        <MobileSelect value={form.level} onValueChange={(v) => setForm({ ...form, level: v })} placeholder="Select your level" options={LEVEL_OPTIONS} triggerClassName="mt-1 rounded-xl h-11" /></div>
      <div><Label className="text-gray-700">Email</Label>
        <Input value={email} readOnly className="mt-1 rounded-xl h-11 bg-gray-50 text-gray-500" /></div>
      <div><Label className="text-gray-700">Date of Birth *</Label>
        <Input required type="date" value={form.date_of_birth} onChange={set('date_of_birth')} className="mt-1 rounded-xl h-11" /></div>
      <div><Label className="text-gray-700">Graduation Year *</Label>
        <Input required value={form.graduation_year} onChange={set('graduation_year')} placeholder="e.g. 2027" maxLength={4} pattern="\d{4}" className="mt-1 rounded-xl h-11" /></div>
      <Button type="submit" disabled={loading || !form.level} className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl h-12 text-base font-bold">
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UserPlus className="w-5 h-5 mr-2" /> Finish Registration</>}
      </Button>
    </form>
  );
}