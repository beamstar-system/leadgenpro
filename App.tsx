import React, { useState, useCallback } from 'react';
import { Users, Database, Zap, Download, RefreshCw, AlertTriangle, DollarSign, CheckCircle } from 'lucide-react';
import { Lead, LeadStatus } from './types';
import { generateSyntheticLeads } from './services/geminiService';
import { DashboardCharts } from './components/DashboardCharts';
import { LeadTable } from './components/LeadTable';

const App: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationCount, setGenerationCount] = useState(5);
  const [resortType, setResortType] = useState('Luxury Beachfront');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const newLeads = await generateSyntheticLeads(generationCount, resortType);
      setLeads(prev => [...newLeads, ...prev]);
    } catch (err) {
      setError("Failed to generate leads. Please check your API Key and try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [generationCount, resortType]);

  const handleUpdateStatus = (id: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const handleExport = () => {
    const verifiedLeads = leads.filter(l => l.status === LeadStatus.VERIFIED || l.status === LeadStatus.SOLD);
    const csvContent = "data:text/csv;charset=utf-8," 
        + "Name,Phone,Resort,Value,Status\n"
        + verifiedLeads.map(l => `${l.firstName} ${l.lastName},${l.phone},${l.resortInterest},${l.estimatedValue},${l.status}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "verified_timeshare_leads.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate simple stats
  const totalValue = leads
    .filter(l => l.status !== LeadStatus.INVALID)
    .reduce((sum, l) => sum + l.estimatedValue, 0);
  
  const verifiedCount = leads.filter(l => l.status === LeadStatus.VERIFIED).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Zap className="text-yellow-400 fill-yellow-400" />
            <span>LeadGen<span className="text-yellow-400">Pro</span></span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Timeshare Acquisition System</p>
        </div>
        
        <nav className="p-4 space-y-2">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-800 rounded-lg text-white">
            <Database className="w-5 h-5" />
            <span>Active Leads</span>
          </div>
          <div className="px-4 py-3 text-slate-400 hover:text-white transition cursor-not-allowed opacity-60">
            <Users className="w-5 h-5 inline-block mr-3" />
            <span>Buyer Network</span>
          </div>
        </nav>

        <div className="mt-auto p-6">
          <div className="bg-slate-800 p-4 rounded-lg">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">System Status</h4>
            <div className="flex items-center gap-2 text-sm text-green-400">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              API Connected
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        
        {/* Header / Generator Controls */}
        <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lead Generation Console</h1>
            <p className="text-gray-500">Generate, verify, and export high-intent timeshare leads.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-2 rounded-xl shadow-sm border border-gray-200 w-full xl:w-auto">
             <div className="flex items-center gap-2 px-2 w-full sm:w-auto">
                <span className="text-sm font-medium text-gray-600 whitespace-nowrap">Resort Type:</span>
                <select 
                  value={resortType}
                  onChange={(e) => setResortType(e.target.value)}
                  className="bg-gray-50 border-gray-200 border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
                >
                  <option>Luxury Beachfront</option>
                  <option>Mountain Ski Lodge</option>
                  <option>Disney/Theme Park</option>
                  <option>International/Europe</option>
                </select>
             </div>
             
             <div className="flex items-center gap-2 px-2 w-full sm:w-auto">
               <span className="text-sm font-medium text-gray-600">Qty:</span>
               <select 
                  value={generationCount}
                  onChange={(e) => setGenerationCount(Number(e.target.value))}
                  className="bg-gray-50 border-gray-200 border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
             </div>

             <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-medium text-white transition-all shadow-md
                  ${isGenerating ? 'bg-indigo-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:transform active:scale-95'}
                `}
             >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4 fill-white" />
                )}
                {isGenerating ? 'Generating...' : 'Generate Leads'}
             </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Pipeline Value</p>
                <p className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                 <DollarSign className="w-5 h-5 text-green-600" />
              </div>
           </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{leads.length}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                 <Database className="w-5 h-5 text-blue-600" />
              </div>
           </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Ready for Sale</p>
                <p className="text-2xl font-bold text-gray-900">{verifiedCount}</p>
              </div>
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                 <CheckCircle className="w-5 h-5 text-indigo-600" />
              </div>
           </div>
        </div>

        {/* Analytics Section */}
        {leads.length > 0 && <DashboardCharts leads={leads} />}

        {/* Lead Table Section */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Recent Generated Leads</h2>
          <button 
             onClick={handleExport}
             disabled={verifiedCount === 0}
             className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export Verified CSV
          </button>
        </div>

        <LeadTable leads={leads} onUpdateStatus={handleUpdateStatus} />
        
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            <strong>Disclaimer:</strong> This application demonstrates CRM functionality using the Gemini API. 
            All names, phone numbers, and personal details generated are <strong>fictional</strong> and created by AI for demonstration purposes only. 
            Real private data is not used or accessible.
        </div>

      </main>
    </div>
  );
};

export default App;