"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Search, RefreshCw, IndianRupee, BookMarked, Users, Save, Calendar } from 'lucide-react';

export default function AdminDashboard() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingFine, setUpdatingFine] = useState(false);
  
  const [fineRate, setFineRate] = useState(10);
  const [totalDues, setTotalDues] = useState(0);
  const [activeIssues, setActiveIssues] = useState(0);

  useEffect(() => {
    fetchAdminData();
  }, []);

  async function fetchAdminData() {
    setLoading(true);
    try {
      const { data: settings } = await supabase.from('settings').select('value').eq('key', 'fine_per_day').maybeSingle();
      if (settings) setFineRate(parseInt(settings.value));

      const { data, error } = await supabase
        .from('transactions')
        .select(`
          id, issue_date, due_date, status, issued_by,
          books (title),
          student:members!transactions_member_id_fkey (full_name, member_id),
          staff:members!transactions_issued_by_fkey (member_id)
        `) // Fetching the staff's member_id via the issued_by link
        .order('issue_date', { ascending: false });

      if (error) throw error;
      if (data) {
        setTransactions(data);
        calculateGlobalStats(data, parseInt(settings?.value || '10'));
      }
    } catch (err) {
      console.error("Admin Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }

  const calculateGlobalStats = (data: any[], rate: number) => {
    let dues = 0;
    let active = 0;
    const now = new Date();
    data.forEach(t => {
      if (t.status === 'issued') {
        active++;
        const due = new Date(t.due_date);
        if (now > due) {
          const diffDays = Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
          dues += (diffDays * rate);
        }
      }
    });
    setTotalDues(dues);
    setActiveIssues(active);
  };

  const updateGlobalFine = async () => {
    setUpdatingFine(true);
    const { error } = await supabase.from('settings').update({ value: fineRate.toString() }).eq('key', 'fine_per_day');
    if (!error) {
      alert("Fine rate updated!");
      fetchAdminData();
    }
    setUpdatingFine(false);
  };

  const filteredTransactions = transactions.filter(t => 
    t.books?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.student?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.student?.member_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.staff?.member_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      {/* 1. COMMAND CENTER HEADER */}
      <div className="max-w-7xl mx-auto mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl"><IndianRupee size={24}/></div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400">Total Outstanding Dues</p>
            <p className="text-2xl font-black text-slate-800">₹{totalDues}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><BookMarked size={24}/></div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400">Books Currently Issued</p>
            <p className="text-2xl font-black text-slate-800">{activeIssues}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm ring-2 ring-emerald-500/10">
          <p className="text-[10px] font-black uppercase text-emerald-600 mb-2">Global Fine Rate (per day)</p>
          <div className="flex gap-2">
            <input type="number" value={fineRate} onChange={(e) => setFineRate(parseInt(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border rounded-lg font-bold outline-none focus:ring-2 focus:ring-emerald-500" />
            <button onClick={updateGlobalFine} disabled={updatingFine} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all">
              {updatingFine ? <Loader2 size={16} className="animate-spin"/> : <Save size={16}/>}
            </button>
          </div>
        </div>
      </div>

      {/* 2. MASTER LEDGER */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2"><Users size={20} className="text-slate-400"/> Master Ledger</h2>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-3 text-slate-400" size={18} />
              <input type="text" placeholder="Search Student, Book, or Staff..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl outline-none text-sm" />
            </div>
            <button onClick={fetchAdminData} className="p-3 hover:bg-slate-100 rounded-xl transition-colors"><RefreshCw size={20} className={loading ? "animate-spin" : ""} /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-6 py-4">Student & Book</th>
                <th className="px-6 py-4">Authorizer</th>
                <th className="px-6 py-4">Issue Date</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-slate-200" size={40}/></td></tr>
              ) : filteredTransactions.map((t) => (
                <tr key={t.id} className="text-sm hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{t.books?.title}</p>
                    <p className="text-[11px] text-slate-500">{t.student?.full_name} • {t.student?.member_id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[11px] font-black bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      {t.staff?.member_id || "System"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs">{new Date(t.issue_date).toLocaleDateString('en-IN')}</td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-700">
                    <div className="flex items-center gap-1"><Calendar size={12} className="text-slate-400"/> {new Date(t.due_date).toLocaleDateString('en-IN')}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${t.status === 'issued' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>{t.status}</span>
                  </td>
                  <td className="px-6 py-4 font-black">
                    {t.status === 'issued' ? (() => {
                        const now = new Date();
                        const due = new Date(t.due_date);
                        if (now > due) {
                          const diff = Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
                          return <span className="text-red-500">₹{diff * fineRate}</span>;
                        }
                        return <span className="text-slate-300">₹0</span>;
                    })() : <span className="text-emerald-500">Settled</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}