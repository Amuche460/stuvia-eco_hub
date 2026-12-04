import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Users, Shield, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Student, executive and staff entry points for a department portal
export default function DepartmentPortalLinks() {
  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
        <Link to={createPageUrl('Register')}>
          <Button size="lg" className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl px-6 text-base shadow-lg shadow-emerald-200">
            <Users className="w-5 h-5 mr-2" /> Register as Student
          </Button>
        </Link>
        <Link to={createPageUrl('RegisterExecutive')}>
          <Button size="lg" className="w-full bg-emerald-900 hover:bg-emerald-950 rounded-xl px-6 text-base shadow-lg shadow-emerald-200">
            <Shield className="w-5 h-5 mr-2" /> Register as Executive
          </Button>
        </Link>
        <Link to={createPageUrl('RegisterStaff')}>
          <Button size="lg" variant="outline" className="w-full border-emerald-700 text-emerald-800 rounded-xl px-6 text-base">
            <BookOpen className="w-5 h-5 mr-2" /> Register as Staff
          </Button>
        </Link>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 justify-center mt-3">
        <Link to={createPageUrl('SignIn')}><Button variant="ghost" size="sm" className="text-emerald-700">Student Sign In</Button></Link>
        <Link to={createPageUrl('ExecutiveSignIn')}><Button variant="ghost" size="sm" className="text-emerald-700">Executive Sign In</Button></Link>
        <Link to={createPageUrl('StaffSignIn')}><Button variant="ghost" size="sm" className="text-emerald-700">Staff Sign In</Button></Link>
      </div>
    </>
  );
}