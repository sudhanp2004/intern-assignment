"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, User, Settings, ArrowRight } from 'lucide-react';

export default function LoginPortal() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      
      {/* Branding Header */}
      <div className="text-center mb-12">
        <div className="bg-emerald-600 p-3 rounded-2xl text-white inline-block mb-4 shadow-lg shadow-emerald-600/20">
          <ShieldCheck size={40} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Plum Claims Engine</h1>
        <p className="text-slate-500 mt-2 font-medium">Select your portal access level</p>
      </div>

      {/* Login Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
        
        {/* Employee Login Card */}
        <button 
          onClick={() => router.push('/user')}
          className="group relative bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-500 transition-all duration-300 text-left flex flex-col h-full overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex-grow">
            <div className="bg-emerald-100 p-3 rounded-lg text-emerald-700 w-fit mb-6">
              <User size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Employee Portal</h2>
            <p className="text-sm text-slate-500 leading-relaxed mb-8">
              Submit new OPD medical claims, upload prescriptions, and view your real-time AI adjudication status and wallet limits.
            </p>
          </div>
          <div className="relative z-10 flex items-center text-sm font-bold text-emerald-600 uppercase tracking-wider group-hover:translate-x-2 transition-transform">
            Access Dashboard <ArrowRight size={16} className="ml-2" />
          </div>
        </button>

        {/* Administrator Login Card */}
        <button 
          onClick={() => router.push('/admin')}
          className="group relative bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-lg hover:shadow-xl hover:border-slate-600 transition-all duration-300 text-left flex flex-col h-full overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-800 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex-grow">
            <div className="bg-slate-800 p-3 rounded-lg text-emerald-400 w-fit mb-6">
              <Settings size={24} />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Admin Control Center</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-8">
              Manage global policy terms, update financial limits, and instantly rewrite the AI engine's clinical memory rules.
            </p>
          </div>
          <div className="relative z-10 flex items-center text-sm font-bold text-emerald-400 uppercase tracking-wider group-hover:translate-x-2 transition-transform">
            Manage Policies <ArrowRight size={16} className="ml-2" />
          </div>
        </button>

      </div>
      
      {/* Footer Note */}
      <div className="mt-12 text-xs font-medium text-slate-400 tracking-wider uppercase text-center">
        Plum Internship Assignment • Single-Pass Architecture
      </div>
    </div>
  );
}