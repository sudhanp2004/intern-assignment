"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, Save, AlertTriangle, CheckCircle, RefreshCw, ArrowLeft, FileJson } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  
  const [policyJson, setPolicyJson] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Fetch the current policy on page load
  useEffect(() => {
    const fetchPolicy = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/admin/policy");
        if (!response.ok) throw new Error("Failed to connect to backend policy store.");
        
        const data = await response.json();
        setPolicyJson(JSON.stringify(data, null, 2));
      } catch (err: any) {
        setStatus({ type: 'error', message: err.message || "Could not load policy data." });
      } finally {
        setIsLoading(false);
      }
    };
    fetchPolicy();
  }, []);

  const handleSavePolicy = async () => {
    setIsSaving(true);
    setStatus(null);

    // 1. Validate JSON syntax before sending to the backend
    let parsedJson;
    try {
      parsedJson = JSON.parse(policyJson);
    } catch (e) {
      setStatus({ type: 'error', message: "Invalid JSON format. Please check your syntax." });
      setIsSaving(false);
      return;
    }

    // 2. Send the update command to the FastAPI server
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/policy/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ policy_json: parsedJson })
      });

      if (!response.ok) throw new Error("Backend rejected the policy update.");

      const result = await response.json();
      setStatus({ type: 'success', message: "Policy saved successfully. RAG memory has been rebuilt." });
      
      // Clear success message after 4 seconds
      setTimeout(() => setStatus(null), 4000);
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || "Failed to update engine rules." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 antialiased p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Navigation and Header */}
        <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/')}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Return to Portal"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <Settings className="text-emerald-400" size={24} /> Configuration Control
              </h1>
              <p className="text-sm text-slate-400 mt-1">Direct memory manipulation for the RAG evaluation engine.</p>
            </div>
          </div>
          
          <button 
            onClick={handleSavePolicy}
            disabled={isSaving || isLoading}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
            Commit to AI Memory
          </button>
        </header>

        {/* Status Alerts */}
        {status && (
          <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 border ${status.type === 'success' ? 'bg-emerald-900/30 border-emerald-800 text-emerald-300' : 'bg-rose-900/30 border-rose-800 text-rose-300'}`}>
            {status.type === 'success' ? <CheckCircle size={20} className="mt-0.5 shrink-0" /> : <AlertTriangle size={20} className="mt-0.5 shrink-0" />}
            <p className="text-sm font-medium">{status.message}</p>
          </div>
        )}

        {/* Code Editor */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[65vh]">
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center gap-2">
            <FileJson size={16} className="text-slate-500" />
            <span className="text-xs font-mono text-slate-400 tracking-wider">policy_dataset.json</span>
          </div>
          
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <RefreshCw className="animate-spin mb-3" size={24} />
              <p className="text-sm font-medium">Extracting rules from vector database...</p>
            </div>
          ) : (
            <textarea
              value={policyJson}
              onChange={(e) => setPolicyJson(e.target.value)}
              spellCheck={false}
              className="flex-1 bg-transparent text-emerald-300 font-mono text-sm p-6 focus:outline-none resize-none leading-relaxed"
              placeholder="Paste or edit policy JSON here..."
            />
          )}
        </div>

      </div>
    </div>
  );
}