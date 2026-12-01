import { Link } from "react-router-dom";
import {
  Shield,
  ArrowLeft,
  FileText,
  Lock,
  UserCheck,
  AlertTriangle,
  Scale,
  RefreshCw,
} from "lucide-react";

const sections = [
  {
    icon: UserCheck,
    title: "1. Account Registration",
    content: [
      "You must provide accurate, complete, and up-to-date information when creating your CyberSage account.",
      "You are responsible for maintaining the confidentiality of your login credentials and for all activities performed through your account.",
      "You must notify us if you suspect unauthorized access to your account.",
      "You must be at least 18 years old or have the consent of a parent or legal guardian to use the platform.",
    ],
  },
  {
    icon: Shield,
    title: "2. Platform Usage",
    content: [
      "CyberSage AI is designed to provide cybersecurity-related tools, information, analysis, and educational assistance.",
      "You agree to use the platform only for lawful and authorized purposes.",
      "You must not use CyberSage AI to access, scan, attack, or compromise systems or networks without proper authorization.",
      "You must not misuse, disrupt, reverse engineer, or attempt to gain unauthorized access to the platform.",
    ],
  },
  {
    icon: Lock,
    title: "3. Privacy and Data Security",
    content: [
      "We may collect account information and technical data necessary to operate and secure the platform.",
      "Your information will be handled in accordance with our applicable privacy practices.",
      "We implement reasonable security measures to protect user information; however, no online system can guarantee absolute security.",
      "You should avoid submitting passwords, confidential information, or sensitive third-party data unless explicitly required and authorized.",
    ],
  },
  {
    icon: AlertTriangle,
    title: "4. Responsible Use of Security Tools",
    content: [
      "All vulnerability scanning, penetration testing, and security assessment activities must be performed only on systems you own or have explicit permission to test.",
      "You are solely responsible for ensuring that your activities comply with applicable laws and regulations.",
      "CyberSage AI must not be used for malicious hacking, unauthorized surveillance, data theft, or other harmful activities.",
    ],
  },
  {
    icon: FileText,
    title: "5. AI-Generated Information",
    content: [
      "AI-generated responses, security findings, and recommendations may contain inaccuracies or incomplete information.",
      "You should independently verify important security findings before taking action.",
      "CyberSage AI does not guarantee that every vulnerability, threat, or security risk will be detected.",
      "The platform is not a substitute for professional cybersecurity audits or expert advice.",
    ],
  },
  {
    icon: Scale,
    title: "6. Limitation of Liability",
    content: [
      "CyberSage AI is provided on an as-available basis without a guarantee of uninterrupted or error-free operation.",
      "To the extent permitted by applicable law, we are not responsible for losses or damages resulting from misuse of the platform, unauthorized activities, or reliance on inaccurate AI-generated information.",
      "Users are responsible for their own actions and the consequences of using the platform.",
    ],
  },
  {
    icon: RefreshCw,
    title: "7. Changes to These Terms",
    content: [
      "We may update these Terms & Conditions from time to time to reflect changes in the platform, security practices, or applicable requirements.",
      "Updated terms will be published on this page with a revised effective date.",
      "Continued use of the platform after updated terms take effect constitutes acceptance where permitted by applicable law.",
    ],
  },
];

function TermsAndConditions() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#080f1d] px-4 py-8">
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/cyber-shield.jpg')" }}
      />
      <div className="pointer-events-none fixed inset-0 bg-[#050b18]/55" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
            <Shield size={36} className="text-cyan-400" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Cyber<span className="text-cyan-400">Sage</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            AI-Powered Cybersecurity Platform
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-7 border-b border-slate-700 pb-5">
            <div className="mb-3 flex items-center gap-2 text-cyan-400">
              <FileText size={20} />
              <span className="text-sm font-semibold uppercase tracking-wider">
                Legal Information
              </span>
            </div>

            <h2 className="text-3xl font-bold text-white">
              Terms & Conditions
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Please read these Terms & Conditions carefully before creating
              an account or using CyberSage AI.
            </p>

            <p className="mt-3 text-xs text-slate-500">
              Effective Date: November 15, 2026
            </p>
          </div>

          <div className="space-y-7">
            {sections.map((section) => {
              const Icon = section.icon;

              return (
                <section key={section.title}>
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                      <Icon size={19} />
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      {section.title}
                    </h3>
                  </div>

                  <ul className="ml-12 list-disc space-y-2 text-sm leading-6 text-slate-400 marker:text-cyan-400">
                    {section.content.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          <div className="mt-8 rounded-xl border border-cyan-400/20 bg-cyan-500/5 p-4">
            <p className="text-sm leading-6 text-slate-300">
              By creating an account and using CyberSage AI, you acknowledge
              that you have read and agreed to these Terms & Conditions.
            </p>
          </div>

          <Link
            to="/register"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <ArrowLeft size={18} />
            Back to Registration
          </Link>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Protected by CyberSage Security Systems
        </p>
      </div>
    </div>
  );
}

export default TermsAndConditions;