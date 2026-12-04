import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Users, Shield, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BTN = 'w-full rounded-xl px-6 text-base font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-95';

// Student, executive and staff entry points for a department portal
export default function DepartmentPortalLinks() {
  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
        <Link to={createPageUrl('Register')}>
          <Button size="lg" className={`${BTN} bg-emerald-700 hover:bg-emerald-800 shadow-lg shadow-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/50`}>
            <Users className="w-5 h-5 mr-2" /> Register as Student
          </Button>
        </Link>
        <Link to={createPageUrl('RegisterExecutive')}>
          <Button size="lg" className={`${BTN} bg-spark-500 hover:bg-spark-600 shadow-lg shadow-spark-400/50 hover:shadow-xl hover:shadow-spark-400/60`}>
            <Shield className="w-5 h-5 mr-2" /> Register as Executive
          </Button>
        </Link>
        <Link to={createPageUrl('RegisterStaff')}>
          <Button size="lg" className={`${BTN} bg-gradient-to-r from-emerald-600 to-spark-500 hover:from-emerald-700 hover:to-spark-600 shadow-lg shadow-spark-400/40 hover:shadow-xl hover:shadow-emerald-500/50`}>
            <BookOpen className="w-5 h-5 mr-2" /> Register as Staff
          </Button>
        </Link>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 justify-center mt-3">
        <Link to={createPageUrl('SignIn')}><Button variant="ghost" size="sm" className="text-emerald-700 font-semibold">Student Sign In</Button></Link>
        <Link to={createPageUrl('ExecutiveSignIn')}><Button variant="ghost" size="sm" className="text-spark-600 font-semibold">Executive Sign In</Button></Link>
        <Link to={createPageUrl('StaffSignIn')}><Button variant="ghost" size="sm" className="text-emerald-700 font-semibold">Staff Sign In</Button></Link>
      </div>
    </>
  );
}