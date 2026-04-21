"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2, AlertCircle, BookOpen, History } from 'lucide-react';

export default function StaffDashboard() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // System States
  const [fineRate, setFineRate] = useState(10);
  const [staffId, setStaffId] = useState<string | null>(null);

  // Form States
  const [memberIDInput, setMemberIDInput] = useState('');
  const [bookTitleInput, setBookTitleInput] = useState('');
  const [dueDateInput, setDueDateInput] = useState('');

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Global Fine Rate
        const { data: settings } = await supabase.from('settings').select('value').eq('key', 'fine_per_day').maybeSingle();
        if (settings) setFineRate(parseInt(settings.value));

        // 2. Get User and immediate fetch to avoid state lag
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setStaffId(user.id);
          await fetchTransactions(user.id);
        }
      } catch (err) {
        console.error("Init Error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  async function fetchTransactions(userId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      id, 
      issue_date, 
      due_date, 
      status, 
      book_id,
      books (title),
      members!transactions_member_id_fkey (full_name, member_id)
    `) // Specify the foreign key for the student
    .eq('issued_by', userId)
    .order('issue_date', { ascending: false });
  
  if (data) setTransactions(data);
  if (error) console.error("Fetch Error Details:", error.message, error.details, error.hint);
}

  const calculateFees = (dueDate: string, status: string) => {
    if (status === 'returned') return "Settled";
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = now.getTime() - due.getTime();
    if (diffTime > 0) {
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `₹${diffDays * fineRate}`;
    }
    return "NA";
  };

  const handleReturnBook = async (transactionId: string, bookId: string) => {
    setActionLoading(transactionId);
    try {
      const { error: transError } = await supabase.from('transactions').update({ status: 'returned' }).eq('id', transactionId);
      if (transError) throw transError;

      await supabase.rpc('increment_book_count', { book_id_input: bookId });
      setNotification({ type: 'success', message: "Book returned!" });
      
      const { data: { user } } = await supabase.auth.getUser();
      if (user) await fetchTransactions(user.id);
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user || !dueDateInput) {
      setNotification({ type: 'error', message: "Session expired or date missing." });
      return;
    }

    setActionLoading('issuing');
    try {
      const { data: member } = await supabase.from('members').select('id, full_name').ilike('member_id', memberIDInput.trim()).maybeSingle();
      if (!member) throw new Error("Student ID not found.");

      const { data: book } = await supabase.from('books').select('id, available_copies').ilike('title', bookTitleInput.trim()).limit(1).maybeSingle();
      if (!book) throw new Error("Book title not found.");
      if (book.available_copies <= 0) throw new Error("No copies available.");

      const { error: transError } = await supabase.from('transactions').insert([{
        member_id: member.id,
        book_id: book.id,
        status: 'issued',
        issued_by: user.id, // Direct ID from Auth session
        due_date: new Date(dueDateInput).toISOString(),
      }]);
      
      if (transError) throw transError;

      await supabase.rpc('decrement_book_count', { book_id_input: book.id });
      setNotification({ type: 'success', message: `Issued to ${member.full_name}` });
      
      setMemberIDInput(''); setBookTitleInput(''); setDueDateInput('');
      await fetchTransactions(user.id); // Immediate UI update
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 px-6 py-8">
      {notification && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-xl border bg-white border-slate-200">
          {notification.type === 'success' ? <CheckCircle2 className="text-emerald-500" /> : <AlertCircle className="text-red-500" />}
          <p className="font-bold text-sm">{notification.message}</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 sticky top-10">
            <h2 className="text-xl font-bold mb-6 text-emerald-900 flex items-center gap-2"><BookOpen size={20}/> Issue Book</h2>
            <form onSubmit={handleIssueBook} className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block ml-1">Student ID</label>
                <input type="text" required value={memberIDInput} onChange={(e) => setMemberIDInput(e.target.value)} className="w-full p-3 border rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block ml-1">Book Title</label>
                <input type="text" required value={bookTitleInput} onChange={(e) => setBookTitleInput(e.target.value)} className="w-full p-3 border rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block ml-1">Return Due Date</label>
                <input type="date" required value={dueDateInput} onChange={(e) => setDueDateInput(e.target.value)} className="w-full p-3 border rounded-lg bg-slate-50 outline-none text-slate-600" />
              </div>
              <button disabled={actionLoading === 'issuing'} className="w-full bg-emerald-800 text-white font-bold py-4 rounded-lg hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50">
                {actionLoading === 'issuing' ? <Loader2 className="animate-spin mx-auto" /> : "Confirm Issuance"}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><History size={20} className="text-slate-400" /> My Activity Log</h2>
              <div className="bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100 text-right">
                <p className="text-[9px] font-black text-emerald-600 uppercase">Rate</p>
                <p className="font-black text-emerald-800 text-sm">₹{fineRate}/day</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading ? <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-slate-300" /></div> : (
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black">
                    <tr>
                      <th className="px-6 py-4">Student & Book</th>
                      <th className="px-6 py-4">Issue Date</th>
                      <th className="px-6 py-4">Due Date</th>
                      <th className="px-6 py-4">Fees</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((t) => (
                      <tr key={t.id} className="text-sm hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{t.books?.title}</p>
                          <p className="text-[11px] text-slate-500">{t.members?.full_name} • {t.members?.member_id}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-xs">{new Date(t.issue_date).toLocaleDateString('en-IN')}</td>
                        <td className="px-6 py-4 text-slate-600 font-medium text-xs">{new Date(t.due_date).toLocaleDateString('en-IN')}</td>
                        <td className="px-6 py-4 font-black text-red-500">{calculateFees(t.due_date, t.status)}</td>
                        <td className="px-6 py-4 uppercase text-[10px] font-black">
                          <span className={t.status === 'issued' ? 'text-amber-600' : 'text-emerald-600'}>{t.status}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {t.status === 'issued' && (
                            <button onClick={() => handleReturnBook(t.id, t.book_id)} disabled={!!actionLoading} className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[10px] font-bold hover:bg-black transition-all">
                              {actionLoading === t.id ? <Loader2 className="animate-spin inline" size={14} /> : "MARK RETURNED"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr><td colSpan={6} className="p-10 text-center text-slate-400 italic">No records found for your ID.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}