

"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, X, Save, Loader2, LogOut, Book, UserPlus, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: '', author: '', department: '', count: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data } = await supabase
          .from('members')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        
        if (data) setUserRole(data.role.toLowerCase());
      }
      setLoading(false);
    };

    getSession();

    // Listen for auth changes (login/logout) to refresh navbar state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        setUserRole(null);
      } else {
        getSession();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/'); // Redirect to Browse Catalogue
    router.refresh();
  };

  const handleSmartSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.rpc('smart_upsert_book', {
        target_title: formData.title.trim(),
        target_author: formData.author.trim(),
        target_dept: formData.department.trim(),
        num_copies: formData.count
      });
      if (error) throw error;
      setIsModalOpen(false);
      setFormData({ title: '', author: '', department: '', count: 1 });
      window.location.reload(); 
    } catch (err: any) {
      alert(err.message);
    } finally { setSubmitting(false); }
  };

  const isAdmin = userRole === 'admin';
  const isStaff = userRole === 'staff' || isAdmin;
  const isStudent = userRole === 'student';

  return (
    <>
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-black text-xl text-emerald-900 tracking-tighter">ZHCET LIBRARY</Link>
          
          <div className="flex items-center gap-6 text-sm font-bold text-slate-600">
            <Link href="/" className="hover:text-emerald-700">Browse Catalogue</Link>

            {!loading && user && (
              <>
                {/* Student specific */}
                {isStudent && (
                  <Link href="/dashboard/my-books" className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg hover:bg-emerald-100">
                    <Book size={16} /> My Books
                  </Link>
                )}

                {/* Staff & Admin powers */}
{isStaff && (
  <>
    {isAdmin ? (
      <Link href="/dashboard/admin" className="flex items-center gap-2 text-blue-700 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors">
        <ShieldCheck size={16} /> Admin Portal
      </Link>
    ) : (
      <Link href="/dashboard/staff" className="hover:text-emerald-700">Staff Portal</Link>
    )}

    <button 
      onClick={() => setIsModalOpen(true)}
      className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
    >
      <Plus size={16} /> Add/Update Books
    </button>
  </>
)}

{/* Admin exclusive (Additional link) */}
{isAdmin && (
  <Link href="/dashboard/admin/signup-staff" className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg hover:bg-amber-100 transition-colors border border-amber-100">
    <UserPlus size={16} /> Sign Up Staff
  </Link>
)}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {!loading && (
            user ? (
              <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-bold text-sm transition-colors">
                <LogOut size={18} /> Logout
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-slate-600 hover:text-emerald-700 font-bold text-sm">Login</Link>
                <Link href="/signup" className="bg-emerald-800 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all">Sign Up</Link>
              </div>
            )
          )}
        </div>
      </nav>

      {/* INVENTORY MODAL (Stays exactly the same) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="font-bold text-slate-800 flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Inventory Management</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form onSubmit={handleSmartSubmit} className="p-8 space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Title</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Author</label>
                <input required value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Dept.</label>
                  <input required placeholder="e.g. CS" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Copies to Add</label>
                  <input type="number" min="1" required value={formData.count} onChange={e => setFormData({...formData, count: parseInt(e.target.value)})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
                </div>
              </div>
              <button disabled={submitting} className="w-full bg-emerald-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors">
                {submitting ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Process Inventory</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}