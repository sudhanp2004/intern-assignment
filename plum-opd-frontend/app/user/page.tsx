"use client";
import React, { useState } from 'react';
import { Upload, ShieldCheck, Activity, AlertTriangle, CheckCircle, RefreshCw, FileText, IndianRupee } from 'lucide-react';

export default function ClaimsDashboard() {
  // Form State
  const [memberId, setMemberId] = useState('EMP001');
  const [claimAmount, setClaimAmount] = useState('1500');
  const [cashlessRequest, setCashlessRequest] = useState(false);
  const [hospitalName, setHospitalName] = useState('Apollo Hospitals');
  const [selectedFile, setSelectedFile] = useState<File[]>([]);

  // Workflow UX States
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const workflowSteps = [
    "Scanning medical document & layout matrices...",
    "Querying local LangChain FAISS policy context stores...",
    "Orchestrating multi-modal Gemini 2.5 Flash validation...",
    "Applying mathematical policy caps and co-pays..."
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Convert the FileList object to a standard JavaScript Array
      setSelectedFile(Array.from(e.target.files));
    }
  };
  const executeAdjudication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please upload a prescription or bill document to proceed.");
      return;
    }

    setIsProcessing(true);
    setCurrentStep(0);
    setError(null);
    setResult(null);

    // Animate the fake stepped loader steps every 900ms to keep user engaged
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < workflowSteps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 900);

    try {
      // Build the Multi-part form boundary payload
      const formData = new FormData();
      formData.append("member_id", memberId);
      formData.append("claim_amount", parseFloat(claimAmount).toFixed(2));
      formData.append("cashless_request", cashlessRequest.toString());
      formData.append("hospital_name", hospitalName);
      // Loop through the array and append each file under the "documents" key
      selectedFile.forEach((file) => {
        formData.append("documents", file);
      });

      const response = await fetch("http://127.0.0.1:8000/api/claims/adjudicate", {
        method: "POST",
        body: formData,
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Server failed to process claim rules.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err.message || "Unable to establish communication with the adjudication backend.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-8 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-lg text-white">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Plum OPD Advantage</h1>
            <p className="text-sm text-slate-500">Autonomous AI Claim Adjudication Engine</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form Entry Column */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FileText size={20} className="text-emerald-600" /> New Claim Submission
          </h2>
          
          <form onSubmit={executeAdjudication} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Member Reference ID</label>
              <input type="text" value={memberId} onChange={(e) => setMemberId(e.target.value)} required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-emerald-500" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Claimed Amount (INR)</label>
                <input type="number" value={claimAmount} onChange={(e) => setClaimAmount(e.target.value)} required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Hospital / Clinic</label>
                <input type="text" value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div className="flex items-center gap-2 py-2">
              <input type="checkbox" id="cashless" checked={cashlessRequest} onChange={(e) => setCashlessRequest(e.target.checked)} className="h-4 w-4 rounded text-emerald-600 border-slate-300 focus:ring-emerald-500" />
              <label htmlFor="cashless" className="text-sm font-medium text-slate-700 selection:bg-transparent cursor-pointer">Request Cashless Settlement</label>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Medical Attachment</label>
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-emerald-500 transition-colors relative bg-slate-50">
                <input type="file" multiple accept="image/*,application/pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <Upload className="mx-auto text-slate-400 mb-2" size={32} />
                <span className="block text-sm font-medium text-slate-700">{selectedFile.length > 0? `${selectedFile.length} document(s) attached`: "Upload or drop multiple receipts & prescriptions"}</span>
                <span className="text-xs text-slate-400 mt-1 block">Supports JPEG, PNG, or PDF files</span>
              </div>
            </div>

            <button type="submit" disabled={isProcessing} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 disabled:bg-slate-400">
              {isProcessing ? <RefreshCw className="animate-spin" size={16} /> : <Activity size={16} />}
              {isProcessing ? "Processing Rule Engine..." : "Analyze and Adjudicate"}
            </button>
          </form>
        </section>

        {/* Results Processing Column */}
        <section className="space-y-6">
          {/* Active Process Stepper Card */}
          {isProcessing && (
            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg border border-slate-800 animate-pulse">
              <h3 className="text-sm font-semibold tracking-wider uppercase text-emerald-400 mb-4 flex items-center gap-2">
                <RefreshCw className="animate-spin" size={16} /> AI Adjudication Execution Core
              </h3>
              <div className="space-y-3">
                {workflowSteps.map((step, idx) => (
                  <div key={idx} className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${idx === currentStep ? 'opacity-100 font-medium text-white' : idx < currentStep ? 'opacity-50 text-emerald-300' : 'opacity-20'}`}>
                    <div className={`h-2 w-2 rounded-full ${idx <= currentStep ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message Layout */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-900 p-4 rounded-xl flex items-start gap-3">
              <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="font-semibold text-sm">System Pipeline Exception</h4>
                <p className="text-xs text-rose-700 mt-0.5 whitespace-pre-wrap">{error}</p>
              </div>
            </div>
          )}

          {/* Adjudication Results Breakdown Card */}
          {result && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
              <div className={`px-6 py-4 flex items-center justify-between border-b ${result.decision === 'APPROVED' ? 'bg-emerald-50 border-emerald-100' : result.decision === 'PARTIAL' ? 'bg-amber-50 border-amber-100' : 'bg-rose-50 border-rose-100'}`}>
                <div className="flex items-center gap-2">
                  {result.decision === 'APPROVED' ? <CheckCircle className="text-emerald-600" /> : <AlertTriangle className={result.decision === 'PARTIAL' ? "text-amber-600" : "text-rose-600"} />}
                  <span className="text-xs font-semibold tracking-wider uppercase text-slate-500">Decision Outcome</span>
                </div>
                <span className={`text-xs font-bold tracking-widest uppercase px-2.5 py-1 rounded-full border ${result.decision === 'APPROVED' ? 'bg-emerald-200/50 text-emerald-800 border-emerald-300' : result.decision === 'PARTIAL' ? 'bg-amber-200/50 text-amber-800 border-amber-300' : 'bg-rose-200/50 text-rose-800 border-rose-300'}`}>
                  {result.decision}
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="block text-xs font-semibold tracking-wider uppercase text-slate-400">Approved Wallet Balance</span>
                    <span className="text-2xl font-bold text-slate-900 flex items-center"><IndianRupee size={20} className="text-slate-400" />{result.approved_amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold tracking-wider uppercase text-slate-400">AI Confidence Score</span>
                    <span className="text-2xl font-bold text-slate-900">{(result.confidence_score * 100).toFixed(0)}%</span>
                  </div>
                </div>

                {result.rejection_reasons && result.rejection_reasons.length > 0 && (
                  <div>
                    <span className="block text-xs font-semibold tracking-wider uppercase text-slate-400 mb-1.5">Rule Violation Ledger</span>
                    <ul className="space-y-1.5">
                      {result.rejection_reasons.map((reason: string, i: number) => (
                        <li key={i} className="text-xs bg-rose-50 border border-rose-100 rounded-lg p-2.5 text-rose-900 font-medium tracking-tight">
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <span className="block text-xs font-semibold tracking-wider uppercase text-slate-400 mb-0.5">Engine Metadata Observations</span>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-150 leading-relaxed">{result.notes}</p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <span className="block text-xs font-semibold tracking-wider uppercase text-slate-400 mb-0.5">Recommended Claimant Actions</span>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{result.next_steps}</p>
                </div>

                <div className="text-right text-[10px] text-slate-400 font-mono tracking-wider pt-2">
                  ID: {result.claim_id}
                </div>
              </div>
            </div>
          )}

          {/* Default Neutral Waiting Slate */}
          {!isProcessing && !result && !error && (
            <div className="h-64 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-center bg-white">
              <Activity size={36} className="text-slate-300 mb-2 animate-pulse" />
              <h3 className="text-sm font-semibold text-slate-700">Awaiting Adjudication Flow</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">Submit a medical claim on the left to initialize the single-pass AI review pipeline.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}