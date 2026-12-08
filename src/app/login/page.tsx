"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Smartphone,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  Shield,
  Building2,
} from "lucide-react";
import { BiznivaLogo } from "@/components/BiznivaLogo";
import {
  AuthLeftPanel,
  GoogleIcon,
  MicrosoftIcon,
} from "@/components/AuthBrandPanel";

export default function LoginPage() {
  const router = useRouter();
  const [portalType, setPortalType] = useState<"business" | "superadmin">("business");
  const [authMethod, setAuthMethod] = useState<"otp" | "password">("otp");
  const [mobileOrEmail, setMobileOrEmail] = useState("+91 98230 11223");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["4", "8", "2", "9", "1", "0"]);
  const [email, setEmail] = useState("rajesh@sharmaelectronics.in");
  const [password, setPassword] = useState("Bizniva@2026");
  const [showPass, setShowPass] = useState(false);
  const [oauthStatus, setOauthStatus] = useState<string | null>(null);

  const targetUrl = portalType === "superadmin" ? "/admin" : "/";

  const markAuthed = () => {
    try {
      localStorage.setItem("bizniva_authed", "1");
      localStorage.setItem("bizniva_portal", portalType);
    } catch {}
  };

  const handleOAuth = (provider: "Google" | "Microsoft") => {
    setOauthStatus(
      `Authenticating ${portalType === "superadmin" ? "Super Admin" : "Business"} via ${provider}...`
    );
    setTimeout(() => {
      markAuthed();
      router.push(targetUrl);
    }, 650);
  };

  const handleDigitChange = (idx: number, val: string) => {
    const char = val.replace(/[^0-9]/g, "").slice(-1);
    setOtpDigits((prev) => prev.map((d, i) => (i === idx ? char : d)));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    markAuthed();
    router.push(targetUrl);
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <AuthLeftPanel />

      <div className="flex-1 relative flex flex-col justify-center items-center p-6 sm:p-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px]">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center">
            <BiznivaLogo size="lg" />
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
            {/* Top gradient accent bar */}
            <div
              className={`h-1.5 w-full bg-gradient-to-r ${
                portalType === "superadmin"
                  ? "from-slate-900 via-indigo-700 to-emerald-500"
                  : "from-indigo-600 via-blue-500 to-emerald-500"
              }`}
            />

            <div className="p-7 sm:p-8 space-y-5">
              {/* Portal Switcher: Business Login vs Super Admin Login */}
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setPortalType("business");
                    setEmail("rajesh@sharmaelectronics.in");
                  }}
                  className={`rounded-lg py-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    portalType === "business"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" /> Business Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPortalType("superadmin");
                    setAuthMethod("password");
                    setEmail("admin@bizniva.in");
                  }}
                  className={`rounded-lg py-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    portalType === "superadmin"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-400" /> Admin Login
                </button>
              </div>

              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    portalType === "superadmin"
                      ? "bg-slate-900 text-emerald-300"
                      : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {portalType === "superadmin"
                    ? "Platform Owner Console"
                    : "Welcome Back"}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 tracking-tight">
                  {portalType === "superadmin"
                    ? "Super Admin Sign In"
                    : "Sign in to Bizniva"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {portalType === "superadmin"
                    ? "Manage SaaS tenants, plans, AI usage & platform security"
                    : "Access your business dashboard, GST billing & AI assistant"}
                </p>
              </div>

              {/* OAuth: Google & Microsoft */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleOAuth("Google")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition cursor-pointer"
                >
                  <GoogleIcon />
                  <span>Login with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth("Microsoft")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition cursor-pointer"
                >
                  <MicrosoftIcon />
                  <span>Login with Microsoft</span>
                </button>
              </div>

              {oauthStatus && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  {oauthStatus}
                </div>
              )}

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  or continue with
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              {/* Method Toggle */}
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthMethod("otp")}
                  className={`rounded-lg py-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    authMethod === "otp"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> Mobile / Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod("password")}
                  className={`rounded-lg py-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    authMethod === "password"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" /> Password
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {authMethod === "otp" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Registered Mobile Number or Email
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={mobileOrEmail}
                          onChange={(e) => setMobileOrEmail(e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setOtpSent(true)}
                          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
                        >
                          {otpSent ? "Sent ✓" : "Send OTP"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          6-Digit Verification OTP
                        </label>
                        {otpSent && (
                          <span className="text-[11px] font-semibold text-emerald-600">
                            OTP Active (04:59)
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-6 gap-2">
                        {otpDigits.map((digit, i) => (
                          <input
                            key={i}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleDigitChange(i, e.target.value)}
                            className="h-11 rounded-xl border border-slate-200 text-center font-mono text-sm font-bold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                          />
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setAuthMethod("otp")}
                          className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                        >
                          Forgot? Use OTP
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white shadow-md transition cursor-pointer ${
                    portalType === "superadmin"
                      ? "bg-slate-900 hover:bg-slate-800 shadow-slate-900/20"
                      : "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-indigo-500/20"
                  }`}
                >
                  <span>
                    {portalType === "superadmin"
                      ? "Sign In to Super Admin Console"
                      : "Sign In to Business OS"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  JWT session security • Rate-limited OTP • Tenant isolation
                </span>
              </div>

              <p className="text-center text-xs text-slate-600">
                New to Bizniva?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  Register your business →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
