import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// ─── Animated Counter ─────────────────────────────────────────────────────────
const Counter: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return <>{count.toLocaleString()}{suffix}</>;
};

// ─── Feature Card ─────────────────────────────────────────────────────────────
const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
  delay: string;
}> = ({ icon, title, description, gradient, delay }) => (
  <div
    className={`group relative bg-white rounded-2xl p-7 shadow-sm hover:shadow-xl border border-gray-100 hover:border-transparent transition-all duration-500 hover:-translate-y-2 cursor-default`}
    style={{ animationDelay: delay }}
  >
    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
      {icon}
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500 pointer-events-none`} />
  </div>
);

// ─── Role Card ────────────────────────────────────────────────────────────────
const RoleCard: React.FC<{
  title: string;
  description: string;
  gradient: string;
  textColor: string;
  loginPath: string;
  registerPath: string;
  icon: React.ReactNode;
  features: string[];
}> = ({ title, description, gradient, textColor, loginPath, registerPath, icon, features }) => (
  <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-8 text-white flex flex-col gap-6 group`}>
    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4 group-hover:scale-125 transition-transform duration-700" />
    <div>
      <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
        {icon}
      </div>
      <h3 className="text-2xl font-extrabold mb-2">{title}</h3>
      <p className="text-white/75 text-sm leading-relaxed">{description}</p>
    </div>
    <ul className="space-y-2.5">
      {features.map(f => (
        <li key={f} className="flex items-center gap-2.5 text-sm text-white/90">
          <span className="w-4 h-4 rounded-full bg-white/25 flex items-center justify-center text-xs flex-shrink-0">✓</span>
          {f}
        </li>
      ))}
    </ul>
    <div className="flex gap-3 mt-auto">
      <Link
        to={registerPath}
        className="flex-1 text-center py-2.5 bg-white text-gray-900 font-bold text-sm rounded-xl hover:bg-white/90 active:scale-95 transition-all duration-200 shadow-md"
      >
        Get Started
      </Link>
      <Link
        to={loginPath}
        className="flex-1 text-center py-2.5 bg-white/20 text-white font-bold text-sm rounded-xl hover:bg-white/30 active:scale-95 transition-all duration-200 backdrop-blur-sm"
      >
        Sign In
      </Link>
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const LandingPage: React.FC = () => {
  return (
    <div className="overflow-x-hidden">
      {/* ════ HERO ════ */}
      <section className="relative py-24 md:py-36 text-center">
        {/* Background mesh gradient */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-100 rounded-full blur-3xl opacity-60" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-teal-100 rounded-full blur-3xl opacity-50" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold px-4 py-2 rounded-full mb-8 tracking-wide uppercase">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          India's Smart Credential Platform · 2025
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tight max-w-4xl mx-auto">
          One Profile.{' '}
          <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
            Verified Skills.
          </span>
          <br />
          Endless Opportunities.
        </h1>

        <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto mt-6 mb-12 leading-relaxed">
          Aggregate all your micro-credentials, map them to NSQF levels, integrate ICD-11 &amp; AYUSH health codes, and get discovered by top employers — all in one platform.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register/learner"
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-4 rounded-2xl text-base font-bold hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl shadow-emerald-200"
          >
            Start for Free →
          </Link>
          <Link
            to="/login/employer"
            className="w-full sm:w-auto bg-gray-900 text-white px-8 py-4 rounded-2xl text-base font-bold hover:bg-gray-800 hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg"
          >
            Hire Verified Talent
          </Link>
        </div>

        {/* Stats Row */}
        <div className="mt-20 grid grid-cols-3 gap-8 max-w-xl mx-auto">
          {[
            { value: 12000, suffix: '+', label: 'Active Learners' },
            { value: 98, suffix: '%', label: 'Verification Rate' },
            { value: 450, suffix: '+', label: 'Employer Partners' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-extrabold text-gray-900">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="text-sm text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════ ROLES ════ */}
      <section className="py-20 max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-3">Who is UpCred-X for?</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Choose your role and get started with a tailored experience.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <RoleCard
            title="Learners"
            description="Build a verified digital portfolio of your skills and credentials, backed by blockchain."
            gradient="from-emerald-500 to-teal-600"
            textColor="text-emerald-600"
            loginPath="/login/learner"
            registerPath="/register/learner"
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>}
            features={['Upload & verify certificates via OCR', 'NSQF skill level mapping', 'ICD-11 & AYUSH code tagging', 'AI-powered skill gap analysis']}
          />
          <RoleCard
            title="Employers"
            description="Discover and hire pre-verified talent with the exact credentials you need."
            gradient="from-blue-500 to-indigo-600"
            textColor="text-blue-600"
            loginPath="/login/employer"
            registerPath="/register/employer"
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>}
            features={['Browse verified learner profiles', 'Filter by NSQF level & skills', 'Blockchain credential verification', 'Instant credential authenticity check']}
          />
          <RoleCard
            title="Administrators"
            description="Manage the platform, review credential requests, and maintain trust integrity."
            gradient="from-violet-500 to-purple-700"
            textColor="text-violet-600"
            loginPath="/login/admin"
            registerPath="/login/admin"
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>}
            features={['Review & approve credential submissions', 'Platform analytics dashboard', 'Manage learner & employer accounts', 'Blockchain verification oversight']}
          />
        </div>
      </section>

      {/* ════ FEATURES ════ */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-3">Why UpCred-X?</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">A platform built for modern India's skill ecosystem.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>}
              title="Unified Skill Profile"
              description="All your certificates and credentials in one verifiable, shareable digital portfolio — powered by blockchain."
              gradient="from-orange-400 to-rose-500"
              delay="0ms"
            />
            <FeatureCard
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>}
              title="Blockchain Verified"
              description="Each credential is hashed and verified on the Ethereum blockchain — tamper-proof and instantly auditable."
              gradient="from-emerald-500 to-teal-600"
              delay="100ms"
            />
            <FeatureCard
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72" /></svg>}
              title="NSQF Mapping"
              description="Automatically map your skills to NSQF levels 1–10, making them universally recognised across industries."
              gradient="from-purple-500 to-indigo-600"
              delay="200ms"
            />
            <FeatureCard
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>}
              title="ICD-11 & AYUSH Codes"
              description="Unique integration of WHO ICD-11 and India's AYUSH NAMASTE morbidity codes for health & wellness credentials."
              gradient="from-blue-500 to-cyan-500"
              delay="300ms"
            />
          </div>
        </div>
      </section>

      {/* ════ MEDICAL DOMAINS SHOWCASE ════ */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-14">
            <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-widest">
              Domain Expansion &amp; Cloud Security
            </span>
            <h2 className="text-4xl font-extrabold mt-3 mb-3">12+ Specialized Medical Industry Domains</h2>
            <p className="text-slate-300 max-w-2xl mx-auto text-sm leading-relaxed">
              Empowering healthcare professionals across Cloud, Cybersecurity, Telemedicine, Genomics, Radiology AI, and Pharma R&amp;D with Aadhaar &amp; PCI TOTP verification.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { icon: '☁️', title: 'Healthcare Cloud', desc: 'FHIR R4 & AWS HealthOmics', color: 'from-sky-500/20 to-blue-600/20 border-sky-500/30' },
              { icon: '🛡️', title: 'Cybersecurity & HIPAA', desc: 'Zero-trust & ISO 27001', color: 'from-red-500/20 to-rose-600/20 border-red-500/30' },
              { icon: '📱', title: 'Telemedicine Tech', desc: 'Remote Care & WebRTC', color: 'from-emerald-500/20 to-teal-600/20 border-emerald-500/30' },
              { icon: '🧬', title: 'Genomics & BioInfo', desc: 'VCF Analytics & DNA Sequencing', color: 'from-purple-500/20 to-violet-600/20 border-purple-500/30' },
              { icon: '🔬', title: 'Radiology AI', desc: 'DICOM & Chest X-Ray AI', color: 'from-amber-500/20 to-orange-600/20 border-amber-500/30' },
              { icon: '💊', title: 'Pharma R&D', desc: 'Clinical Trials & PCI Registry', color: 'from-indigo-500/20 to-blue-700/20 border-indigo-500/30' },
              { icon: '🧠', title: 'Mental Health Tech', desc: 'Digital Biomarkers & CBT', color: 'from-pink-500/20 to-rose-500/20 border-pink-500/30' },
              { icon: '🚑', title: 'Emergency Care', desc: 'Real-time Triage & Trauma', color: 'from-red-600/20 to-orange-500/20 border-red-600/30' },
            ].map(d => (
              <div key={d.title} className={`p-5 rounded-2xl bg-gradient-to-br ${d.color} border backdrop-blur-md hover:-translate-y-1 transition-all duration-300`}>
                <span className="text-3xl mb-3 block">{d.icon}</span>
                <h4 className="font-bold text-sm text-white mb-1">{d.title}</h4>
                <p className="text-xs text-slate-400">{d.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/medical-domains" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 text-white font-bold text-sm hover:bg-violet-500 transition-all shadow-lg shadow-violet-900/50">
              Explore Medical Domains Hub →
            </Link>
          </div>
        </div>
      </section>

      {/* ════ CTA ════ */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-12 relative overflow-hidden shadow-2xl shadow-emerald-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/4 -translate-x-1/4" />
          <div className="relative">
            <h2 className="text-4xl font-extrabold text-white mb-4">Ready to build your skill profile?</h2>
            <p className="text-white/80 text-base mb-8 max-w-lg mx-auto">
              Join thousands of learners who have already verified their credentials and landed their dream careers.
            </p>
            <Link
              to="/register/learner"
              className="inline-block bg-white text-emerald-700 font-bold px-10 py-4 rounded-2xl text-base hover:bg-white/90 hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg"
            >
              Create Free Account →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;