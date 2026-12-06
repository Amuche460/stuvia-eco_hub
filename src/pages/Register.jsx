import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import MfaFlow from "@/components/MfaFlow";
import { MfaScreen } from "@/components/MfaParts";
import { signInWithProvider } from "@/lib/authMfaFlow";
import { safeReturnTo } from "@/lib/authReturnTo";
import { getActiveDepartment } from "@/lib/activeDepartment";

// Account sign-up: email + password, then the emailed 6-digit code.
export default function Register() {
  const dept = getActiveDepartment();
  const returnTo = new URLSearchParams(window.location.search).has("returnTo") ? safeReturnTo() : "/SignIn";
  const [step, setStep] = useState("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    setLoading(true);
    try {
      await base44.auth.register({ email: email.trim(), password });
      setStep("otp");
    } catch (err) {
      setError(err.message || "Could not create your account");
    } finally { setLoading(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email: email.trim(), otpCode: code.trim() });
      if (result.mfa_required) { setChallenge(result); return; }
      base44.auth.setToken(result.access_token);
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Invalid or expired code");
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    setError(""); setInfo("");
    try {
      await base44.auth.resendOtp(email.trim());
      setInfo("A new code has been sent to your email.");
    } catch (err) { setError(err.message || "Could not resend the code"); }
  };

  if (challenge) return <MfaScreen><MfaFlow challenge={challenge} returnTo={returnTo} /></MfaScreen>;

  return (
    <AuthLayout
      icon={UserPlus}
      title={step === "form" ? "Create your account" : "Check your email"}
      subtitle={step === "form" ? `Use the email on your ${dept.shortCode} record` : `Enter the 6-digit code sent to ${email}`}
      footer={<>Already have an account?{" "}<Link to={`/login${window.location.search}`} className="text-primary font-medium hover:underline">Log in</Link></>}
    >
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      {info && <div className="mb-4 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">{info}</div>}
      {step === "form" ? (
        <>
          <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={() => signInWithProvider("google", returnTo)}>
            <GoogleIcon className="w-5 h-5 mr-2" /> Continue with Google
          </Button>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-12" /></div>
            <div className="space-y-2"><Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" /></div>
            <div className="space-y-2"><Label htmlFor="confirm">Confirm password</Label>
              <Input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12" /></div>
            <Button type="submit" className="w-full h-12 font-bold" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create account"}
            </Button>
          </form>
        </>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <Input inputMode="numeric" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" className="h-12 text-center text-lg tracking-widest" />
          <Button type="submit" className="w-full h-12 font-bold" disabled={loading || code.trim().length < 6}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify email"}
          </Button>
          <button type="button" onClick={handleResend} className="w-full text-sm text-primary hover:underline">Resend code</button>
        </form>
      )}
    </AuthLayout>
  );
}