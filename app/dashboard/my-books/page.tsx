// "use client";
// import { useEffect, useState } from 'react';
// import { supabase } from '@/lib/supabase';
// import { Loader2, Book, Clock, AlertCircle, History } from 'lucide-react';

// export default function MyBooks() {
//   const [transactions, setTransactions] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [userName, setUserName] = useState('');

//   useEffect(() => {
//     fetchMyBooks();
//   }, []);

//   async function fetchMyBooks() {
//     setLoading(true);
//     const { data: { user } } = await supabase.auth.getUser();
    
//     if (user) {
//       // 1. Fetch user's name for a personal touch
//       const { data: profile } = await supabase.from('members').select('full_name').eq('id', user.id).single();
//       if (profile) setUserName(profile.full_name);

//       // 2. Fetch only THIS student's transactions
//       const { data } = await supabase
//         .from('transactions')
//         .select(`id, issue_date, due_date, status, books (title, author, department)`)
//         .eq('member_id', user.id)
//         .order('issue_date', { ascending: false });
      
//       if (data) setTransactions(data);
//     }
//     setLoading(false);
//   }

//   const calculateFees = (dueDate: string, status: string) => {
//     if (status === 'returned') return null;
//     const now = new Date();
//     const due = new Date(dueDate);
//     const diffTime = now.getTime() - due.getTime();
    
//     if (diffTime > 0) {
//       const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//       return diffDays * 10; // ₹10 per day
//     }
//     return 0;
//   };

//   const activeLoans = transactions.filter(t => t.status === 'issued');
//   const pastHistory = transactions.filter(t => t.status === 'returned');

//   if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-800" size={40} /></div>;

//   return (
//     <div className="min-h-screen bg-slate-50 p-8">
//       <div className="max-w-5xl mx-auto">
//         <header className="mb-10">
//           <h1 className="text-3xl font-black text-slate-800 tracking-tight">My Library Record</h1>
//           <p className="text-slate-500">Welcome back, {userName}. Here is your borrowing activity.</p>
//         </header>

//         {/* Section 1: Active Loans */}
//         <section className="mb-12">
//           <h2 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-6">
//             <Clock size={20} className="text-emerald-600" /> Currently Borrowed
//           </h2>
          
//           {activeLoans.length === 0 ? (
//             <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
//               <p className="text-slate-400 font-medium">You don't have any books issued at the moment.</p>
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {activeLoans.map((t) => {
//                 const fine = calculateFees(t.due_date, t.status);
//                 const isOverdue = fine && fine > 0;

//                 return (
//                   <div key={t.id} className={`bg-white p-6 rounded-3xl border-2 transition-all ${isOverdue ? 'border-red-100 shadow-red-50' : 'border-white shadow-sm'}`}>
//                     <div className="flex justify-between items-start mb-4">
//                       <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${isOverdue ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
//                         {isOverdue ? 'Overdue' : 'Issued'}
//                       </span>
//                       {isOverdue && <AlertCircle size={18} className="text-red-500" />}
//                     </div>
                    
//                     <h3 className="font-bold text-slate-800 text-lg mb-1">{t.books?.title}</h3>
//                     <p className="text-slate-500 text-sm mb-4 italic">{t.books?.author}</p>
                    
//                     <div className="space-y-2 pt-4 border-t border-slate-50">
//                       <div className="flex justify-between text-xs">
//                         <span className="text-slate-400">Due Date:</span>
//                         <span className={`font-bold ${isOverdue ? 'text-red-600' : 'text-slate-700'}`}>
//                           {new Date(t.due_date).toLocaleDateString('en-IN')}
//                         </span>
//                       </div>
//                       <div className="flex justify-between text-xs">
//                         <span className="text-slate-400">Current Fine:</span>
//                         <span className={`font-black ${isOverdue ? 'text-red-600' : 'text-emerald-600'}`}>
//                           {isOverdue ? `₹${fine}` : '₹0 (On Time)'}
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </section>

//         {/* Section 2: History */}
//         <section>
//           <h2 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-6">
//             <History size={20} className="text-slate-400" /> Borrowing History
//           </h2>
//           <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
//             <table className="w-full text-left text-sm">
//               <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
//                 <tr>
//                   <th className="px-6 py-4">Book Title</th>
//                   <th className="px-6 py-4">Return Date</th>
//                   <th className="px-6 py-4">Status</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {pastHistory.map((t) => (
//                   <tr key={t.id}>
//                     <td className="px-6 py-4 font-bold text-slate-700">{t.books?.title}</td>
//                     <td className="px-6 py-4 text-slate-500">{new Date(t.issue_date).toLocaleDateString('en-IN')}</td>
//                     <td className="px-6 py-4"><span className="text-emerald-600 font-bold uppercase text-[10px]">Returned</span></td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// }

"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Book, Clock, AlertCircle, History } from 'lucide-react';

export default function MyBooks() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  // 1. New state to hold the dynamic fine rate
  const [fineRate, setFineRate] = useState<number>(10); 

  useEffect(() => {
    fetchMyBooks();
  }, []);

  async function fetchMyBooks() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Fetch user's name
      const { data: profile } = await supabase.from('members').select('full_name').eq('id', user.id).single();
      if (profile) setUserName(profile.full_name);

      // 2. NEW: Fetch the dynamic fine rate from your 'settings' table
      const { data: settingsData } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'fine_per_day') // Matching your 'fine_per_day' key
        .single();

      if (settingsData) {
        setFineRate(Number(settingsData.value));
      }

      // Fetch student's transactions
      const { data } = await supabase
        .from('transactions')
        .select(`id, issue_date, due_date, status, books (title, author, department)`)
        .eq('member_id', user.id)
        .order('issue_date', { ascending: false });
      
      if (data) setTransactions(data);
    }
    setLoading(false);
  }

  const calculateFees = (dueDate: string, status: string) => {
    if (status === 'returned') return null;
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = now.getTime() - due.getTime();
    
    if (diffTime > 0) {
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      // 3. Updated math to use the dynamic fineRate instead of hardcoded 10
      return diffDays * fineRate; 
    }
    return 0;
  };

  const activeLoans = transactions.filter(t => t.status === 'issued');
  const pastHistory = transactions.filter(t => t.status === 'returned');

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-800" size={40} /></div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">My Library Record</h1>
          <p className="text-slate-500">Welcome back, {userName}. Here is your borrowing activity.</p>
        </header>

        {/* Section 1: Active Loans */}
        <section className="mb-12">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-6">
            <Clock size={20} className="text-emerald-600" /> Currently Borrowed
          </h2>
          
          {activeLoans.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
              <p className="text-slate-400 font-medium">You don't have any books issued at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeLoans.map((t) => {
                const fine = calculateFees(t.due_date, t.status);
                const isOverdue = fine && fine > 0;

                return (
                  <div key={t.id} className={`bg-white p-6 rounded-3xl border-2 transition-all ${isOverdue ? 'border-red-100 shadow-red-50' : 'border-white shadow-sm'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${isOverdue ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {isOverdue ? 'Overdue' : 'Issued'}
                      </span>
                      {isOverdue && <AlertCircle size={18} className="text-red-500" />}
                    </div>
                    
                    <h3 className="font-bold text-slate-800 text-lg mb-1">{t.books?.title}</h3>
                    <p className="text-slate-500 text-sm mb-4 italic">{t.books?.author}</p>
                    
                    <div className="space-y-2 pt-4 border-t border-slate-50">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Due Date:</span>
                        <span className={`font-bold ${isOverdue ? 'text-red-600' : 'text-slate-700'}`}>
                          {new Date(t.due_date).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Current Fine:</span>
                        <span className={`font-black ${isOverdue ? 'text-red-600' : 'text-emerald-600'}`}>
                          {isOverdue ? `₹${fine}` : '₹0 (On Time)'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: History */}
        <section>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-6">
            <History size={20} className="text-slate-400" /> Borrowing History
          </h2>
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Book Title</th>
                  <th className="px-6 py-4">Return Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pastHistory.map((t) => (
                  <tr key={t.id}>
                    <td className="px-6 py-4 font-bold text-slate-700">{t.books?.title}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(t.issue_date).toLocaleDateString('en-IN')}</td>
                    <td className="px-6 py-4"><span className="text-emerald-600 font-bold uppercase text-[10px]">Returned</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}