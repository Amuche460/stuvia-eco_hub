import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import NesaLogo from '../components/NesaLogo';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Shield, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getActiveDepartment, isMatricAllowed, matricRuleText, associationScope } from '@/lib/activeDepartment';

export default function ExecutiveSignIn() {
  const dept = getActiveDepartment();
  const [matricNo, setMatricNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = matricNo.trim();

    // Validate the department's matric code at positions 3-4
    if (trimmed.length < 4 || !isMatricAllowed(dept, trimmed)) {
      setError(`Invalid matriculation number. ${matricRuleText(dept) || 'Please check and try again.'}`);
      return;
    }

    setLoading(true);

    const executives = await base44.entities.Executive.filter({
      matric_no: { $regex: `^\\s*${trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, $options: 'i' },
      is_active: true,
      ...associationScope(dept.id),
    });

    if (executives.length === 0) {
      setError('No executive account found with this matriculation number. Please register first.');
      setLoading(false);
      return;
    }

    const exec = executives[0];

    if (!exec.is_approved) {
      setError('Your registration is pending admin approval. Please contact the admin or re-register with the exco secret code for instant approval.');
      setLoading(false);
      return;
    }

    // Check term expiry — delete expired executive
    const termEnd = new Date(exec.term_end_date);
    if (termEnd < new Date()) {
      await base44.entities.Executive.delete(exec.id);
      setError('Your executive term has ended and your record has been removed. You can still access the student portal.');
      setLoading(false);
      return;
    }

    // Check 400L graduation auto-logout
    if (exec.level === '400' && exec.graduation_year) {
      const logoutDate = new Date(`January 1, ${parseInt(exec.graduation_year) + 1}`);
      if (new Date() >= logoutDate) {
        setError('Your executive session has expired (graduated). Access the student portal instead.');
        setLoading(false);
        return;
      }
    }

    // Direct sign-in — no OTP needed
    localStorage.setItem('nesa_executive_id', exec.id);
    window.location.href = createPageUrl('ExecutiveDashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-white flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <NesaLogo size="md" />
          <div className="bg-purple-100 rounded-2xl p-3 w-fit mx-auto mt-4 mb-3">
            <Shield className="w-6 h-6 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Executive Sign In</h1>
          <p className="text-gray-500 text-sm mt-1">For approved {dept.shortCode} executives only</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-purple-100 shadow-lg p-6 space-y-4">
          <div>
            <Label className="text-gray-700">Matriculation Number</Label>
            <Input required value={matricNo} onChange={e => setMatricNo(e.target.value)}
              placeholder="e.g. 22AF001234" className="mt-1 rounded-xl h-11" />
            {matricRuleText(dept) && <p className="text-xs text-gray-400 mt-1">{matricRuleText(dept)}</p>}
          </div>
          <Button type="submit" disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800 rounded-xl h-12 text-base">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </Button>
        </form>

        <div className="text-center mt-4 space-y-2">
          <p className="text-sm text-gray-500">
            Not registered yet?{' '}
            <Link to={createPageUrl('RegisterExecutive')} className="text-purple-700 font-medium">Register as Executive</Link>
          </p>
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600">
            <ArrowLeft className="w-3 h-3" /> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}