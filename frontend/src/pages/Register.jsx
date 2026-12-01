import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  UserRound,
  Mail,
  LockKeyhole,
  UserPlus,
  CheckCircle2,
  Loader2,
  CalendarDays,
  BriefcaseBusiness,
} from "lucide-react";

import { registerUser } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";

const professionalRoles = [
  "Student",
  "Developer",
  "Security Analyst",
  "Penetration Tester",
  "Security Researcher",
  "IT Professional",
  "Other",
];

function Register() {
  const { isAuthenticated } = useAuthStore();

  const [successMessage, setSuccessMessage] = useState(() =>
    sessionStorage.getItem("registrationSuccess") === "true"
      ? "Registration successful. Please verify your email."
      : "",
  );

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !successMessage) {
      window.location.replace("/dashboard");
    }
  }, [isAuthenticated, successMessage]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    dateOfBirth: "",
    professionalRole: "",
    otherProfessionalRole: "",
  });

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!termsAccepted) {
      alert("Please accept the Terms & Conditions to continue.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Password and Confirm Password do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerUser(formData);

      sessionStorage.setItem("registrationSuccess", "true");

      setSuccessMessage("Registration successful. Please verify your email.");

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        dateOfBirth: "",
        professionalRole: "",
        otherProfessionalRole: "",
      });
      setTermsAccepted(false);
    } catch (error) {
      if (error.response?.data?.errors) {
        alert(error.response.data.errors[0].message);
      } else {
        alert(error.response?.data?.message || "Registration Failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full items-start justify-center overflow-x-clip bg-[#080f1d] px-4 pt-5 pb-2">
      {/* Full-page background */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/cyber-shield.jpg')",
        }}
      />

      {/* Dark overlay */}
      <div className="pointer-events-none fixed inset-0 bg-[#050b18]/35" />

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-1">
        {/* Branding */}
        <div className="mb-1 text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
            <Shield size={36} className="text-cyan-400" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Cyber<span className="text-cyan-400">Sage</span>
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            AI-Powered Cybersecurity Platform
          </p>
        </div>

        {/* Registration Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
          {successMessage ? (
            /* Success Screen */
            <div className="py-8 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Registration Successful!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Your CyberSage account has been created successfully. A
                verification link has been sent to your email address. Please
                verify your email before logging in.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-white">
                  Create Account
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Join CyberSage and secure your digital world.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                {/* Full Name */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Full Name
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <UserRound size={18} className="shrink-0 text-slate-500" />

                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      minLength={3}
                      maxLength={80}
                      autoComplete="name"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Email Address
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <Mail size={18} className="shrink-0 text-slate-500" />

                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      autoComplete="email"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Date of Birth
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <CalendarDays
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      max={today}
                      required
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>

                {/* Professional Role */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Professional Role
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <BriefcaseBusiness
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <select
                      name="professionalRole"
                      value={formData.professionalRole}
                      onChange={handleChange}
                      required
                      className="w-full cursor-pointer bg-transparent px-3 py-2.5 text-sm text-white outline-none [color-scheme:dark]"
                    >
                      <option value="" disabled>
                        Select your professional role
                      </option>

                      {professionalRoles.map((role) => (
                        <option
                          key={role}
                          value={role}
                          className="bg-[#111c2e] text-white"
                        >
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Other Professional Role (conditionally rendered) */}
                {formData.professionalRole === "Other" && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-300">
                      Please Specify Your Profession
                    </label>

                    <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                      <BriefcaseBusiness
                        size={18}
                        className="shrink-0 text-slate-500"
                      />

                      <input
                        type="text"
                        name="otherProfessionalRole"
                        placeholder="Enter your profession"
                        value={formData.otherProfessionalRole}
                        onChange={handleChange}
                        required
                        maxLength={80}
                        className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                )}

                {/* Password */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <LockKeyhole
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type="password"
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-300">
                    Confirm Password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <LockKeyhole
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      autoComplete="new-password"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Terms & Conditions */}
                <div className="flex items-start gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="termsAccepted"
                    checked={termsAccepted}
                    disabled={!termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-cyan-400 disabled:cursor-not-allowed"
                  />

                  <label
                    htmlFor="termsAccepted"
                    className="text-sm leading-5 text-slate-400"
                  >
                    I agree to the{" "}
                    <button
                      type="button"
                      onClick={() => setShowTermsModal(true)}
                      className="font-semibold text-cyan-400 hover:text-cyan-300 underline"
                    >
                      Terms & Conditions
                    </button>
                    .
                  </label>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus size={18} />
                      Create Account
                    </>
                  )}
                </button>
              </form>

              {/* Login Link */}
              <p className="mt-4 text-center text-sm text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/"
                  className="font-semibold text-cyan-400 transition hover:text-cyan-300"
                >
                  Sign In
                </Link>
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="mt-0 text-center text-[11px] text-slate-500">
          Protected by CyberSage Security Systems
        </p>
      </div>

      {/* Terms & Conditions Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#111c2e] p-6 shadow-2xl">
            <div className="mb-5">
              <div className="mb-2 flex items-center gap-2">
                <Shield className="text-cyan-400" size={22} />
                <span className="text-xs font-semibold tracking-widest text-cyan-400">
                  CYBERSAGE AI
                </span>
              </div>

              <h2 className="text-2xl font-bold text-white">
                Terms & Conditions
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Please read these terms carefully before creating your account.
              </p>
            </div>

            <div className="space-y-5 text-sm leading-6 text-slate-300">
              <section>
                <h3 className="font-semibold text-cyan-400">
                  1. Account Registration
                </h3>
                <p>
                  You must provide accurate information and maintain the
                  confidentiality of your account credentials.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">
                  2. Acceptable Use
                </h3>
                <p>
                  CyberSage AI must only be used for lawful and authorized
                  cybersecurity activities. Unauthorized access, scanning or
                  attacks against systems are prohibited.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">
                  3. Privacy & Security
                </h3>
                <p>
                  Your account information may be processed to provide and
                  secure the platform's services.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">
                  4. Account Security
                </h3>
                <p>
                  You are responsible for protecting your password and
                  authentication methods.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">
                  5. AI-Generated Information
                </h3>
                <p>
                  AI-generated responses and security findings may contain
                  inaccuracies. Always verify important findings before taking
                  action.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">
                  6. Responsible Cybersecurity
                </h3>
                <p>
                  All vulnerability scanning and penetration testing must be
                  performed only on systems you own or have explicit permission
                  to test.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-cyan-400">7. Acceptance</h3>
                <p>
                  By accepting these terms, you acknowledge that you have read
                  and agree to follow these conditions.
                </p>
              </section>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="flex-1 rounded-xl border border-slate-600 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  setTermsAccepted(true);
                  setShowTermsModal(false);
                }}
                className="flex-1 rounded-xl bg-cyan-500 py-3 font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                I Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;