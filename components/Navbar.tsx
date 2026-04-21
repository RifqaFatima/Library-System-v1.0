

// "use client";
// import { useEffect, useState } from 'react';
// import { supabase } from '@/lib/supabase';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';
// import { Plus, X, Save, Loader2, LogOut, Book, UserPlus, ShieldCheck } from 'lucide-react';

// export default function Navbar() {
//   const router = useRouter();
//   const [user, setUser] = useState<any>(null);
//   const [userRole, setUserRole] = useState<string | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [formData, setFormData] = useState({ title: '', author: '', department: '', count: 1 });
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const getSession = async () => {
//       setLoading(true);
//       const { data: { user } } = await supabase.auth.getUser();
//       setUser(user);

//       if (user) {
//         const { data } = await supabase
//           .from('members')
//           .select('role')
//           .eq('id', user.id)
//           .maybeSingle();
        
//         if (data) setUserRole(data.role.toLowerCase());
//       }
//       setLoading(false);
//     };

//     getSession();

//     // Listen for auth changes (login/logout) to refresh navbar state
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setUser(session?.user ?? null);
//       if (!session) {
//         setUserRole(null);
//       } else {
//         getSession();
//       }
//     });

//     return () => subscription.unsubscribe();
//   }, []);

//   const handleLogout = async () => {
//     await supabase.auth.signOut();
//     router.push('/'); // Redirect to Browse Catalogue
//     router.refresh();
//   };

//   const handleSmartSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSubmitting(true);
//     try {
//       const { error } = await supabase.rpc('smart_upsert_book', {
//         target_title: formData.title.trim(),
//         target_author: formData.author.trim(),
//         target_dept: formData.department.trim(),
//         num_copies: formData.count
//       });
//       if (error) throw error;
//       setIsModalOpen(false);
//       setFormData({ title: '', author: '', department: '', count: 1 });
//       window.location.reload(); 
//     } catch (err: any) {
//       alert(err.message);
//     } finally { setSubmitting(false); }
//   };

//   const isAdmin = userRole === 'admin';
//   const isStaff = userRole === 'staff' || isAdmin;
//   const isStudent = userRole === 'student';

//   return (
//     <>
//       <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
//         <div className="flex items-center gap-8">
//           <Link href="/" className="font-black text-xl text-emerald-900 tracking-tighter">ZHCET LIBRARY</Link>
          
//           <div className="flex items-center gap-6 text-sm font-bold text-slate-600">
//             <Link href="/" className="hover:text-emerald-700">Browse Catalogue</Link>

//             {!loading && user && (
//               <>
//                 {/* Student specific */}
//                 {isStudent && (
//                   <Link href="/dashboard/my-books" className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg hover:bg-emerald-100">
//                     <Book size={16} /> My Books
//                   </Link>
//                 )}

//                 {/* Staff & Admin powers */}
// {isStaff && (
//   <>
//     {isAdmin ? (
//       <Link href="/dashboard/admin" className="flex items-center gap-2 text-blue-700 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors">
//         <ShieldCheck size={16} /> Admin Portal
//       </Link>
//     ) : (
//       <Link href="/dashboard/staff" className="hover:text-emerald-700">Staff Portal</Link>
//     )}

//     <button 
//       onClick={() => setIsModalOpen(true)}
//       className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
//     >
//       <Plus size={16} /> Add/Update Books
//     </button>
//   </>
// )}

// {/* Admin exclusive (Additional link) */}
// {isAdmin && (
//   <Link href="/dashboard/admin/signup-staff" className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg hover:bg-amber-100 transition-colors border border-amber-100">
//     <UserPlus size={16} /> Sign Up Staff
//   </Link>
// )}
//               </>
//             )}
//           </div>
//         </div>

//         <div className="flex items-center gap-4">
//           {!loading && (
//             user ? (
//               <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-bold text-sm transition-colors">
//                 <LogOut size={18} /> Logout
//               </button>
//             ) : (
//               <div className="flex items-center gap-4">
//                 <Link href="/login" className="text-slate-600 hover:text-emerald-700 font-bold text-sm">Login</Link>
//                 <Link href="/signup" className="bg-emerald-800 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all">Sign Up</Link>
//               </div>
//             )
//           )}
//         </div>
//       </nav>

//       {/* INVENTORY MODAL (Stays exactly the same) */}
//       {isModalOpen && (
//         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//           <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
//             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
//               <h2 className="font-bold text-slate-800 flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Inventory Management</h2>
//               <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
//             </div>
//             <form onSubmit={handleSmartSubmit} className="p-8 space-y-5">
//               <div>
//                 <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Title</label>
//                 <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
//               </div>
//               <div>
//                 <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Author</label>
//                 <input required value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Dept.</label>
//                   <input required placeholder="e.g. CS" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
//                 </div>
//                 <div>
//                   <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Copies to Add</label>
//                   <input type="number" min="1" required value={formData.count} onChange={e => setFormData({...formData, count: parseInt(e.target.value)})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900" />
//                 </div>
//               </div>
//               <button disabled={submitting} className="w-full bg-emerald-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors">
//                 {submitting ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Process Inventory</>}
//               </button>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, X, Save, Loader2, LogOut, Book, UserPlus, ShieldCheck, Menu } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Mobile menu state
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
    setIsMenuOpen(false);
    router.push('/');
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
          <Link href="/" className="font-black text-xl text-emerald-900 tracking-tighter shrink-0">ZHCET LIBRARY</Link>
          
          {/* Desktop Links - Hidden on Mobile */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-bold text-slate-600">
            <Link href="/" className="hover:text-emerald-700">Browse Catalogue</Link>

            {!loading && user && (
              <>
                {isStudent && (
                  <Link href="/dashboard/my-books" className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg hover:bg-emerald-100">
                    <Book size={16} /> My Books
                  </Link>
                )}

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

                {isAdmin && (
                  <Link href="/dashboard/admin/signup-staff" className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg hover:bg-amber-100 transition-colors border border-amber-100">
                    <UserPlus size={16} /> Sign Up Staff
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        {/* Desktop Logout/Auth - Hidden on Mobile */}
        <div className="hidden lg:flex items-center gap-4">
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

        {/* Hamburger Icon - Visible only on Mobile */}
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* MOBILE OVERLAY MENU */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Dark Backdrop */}
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          
          {/* Sliding Content */}
          <div className="fixed inset-y-0 right-0 w-3/4 max-w-sm bg-white shadow-2xl flex flex-col p-6 animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-8">
              <span className="font-black text-emerald-900">MENU</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="flex flex-col gap-4 overflow-y-auto">
              <Link onClick={() => setIsMenuOpen(false)} href="/" className="text-lg font-bold text-slate-700 p-3 hover:bg-slate-50 rounded-xl">Browse Catalogue</Link>
              
              {!loading && user && (
                <>
                  <div className="h-px bg-slate-100 my-2" />
                  
                  {isStudent && (
                    <Link onClick={() => setIsMenuOpen(false)} href="/dashboard/my-books" className="flex items-center gap-3 text-emerald-700 font-bold p-3 bg-emerald-50 rounded-xl">
                      <Book size={20} /> My Books
                    </Link>
                  )}

                  {isStaff && (
                    <>
                      {isAdmin ? (
                        <Link onClick={() => setIsMenuOpen(false)} href="/dashboard/admin" className="flex items-center gap-3 text-blue-700 font-bold p-3 bg-blue-50 rounded-xl">
                          <ShieldCheck size={20} /> Admin Portal
                        </Link>
                      ) : (
                        <Link onClick={() => setIsMenuOpen(false)} href="/dashboard/staff" className="text-lg font-bold text-slate-700 p-3 hover:bg-slate-50 rounded-xl">Staff Portal</Link>
                      )}
                      
                      <button 
                        onClick={() => { setIsMenuOpen(false); setIsModalOpen(true); }}
                        className="flex items-center gap-3 text-emerald-700 font-bold p-3 bg-emerald-50 rounded-xl w-full text-left"
                      >
                        <Plus size={20} /> Add/Update Books
                      </button>
                    </>
                  )}

                  {isAdmin && (
                    <Link onClick={() => setIsMenuOpen(false)} href="/dashboard/admin/signup-staff" className="flex items-center gap-3 text-amber-700 font-bold p-3 bg-amber-50 rounded-xl">
                      <UserPlus size={20} /> Sign Up Staff
                    </Link>
                  )}
                  
                  <div className="mt-auto pt-6">
                    <button onClick={handleLogout} className="flex items-center gap-3 text-red-600 font-bold p-3 w-full text-left hover:bg-red-50 rounded-xl">
                      <LogOut size={20} /> Logout
                    </button>
                  </div>
                </>
              )}

              {!loading && !user && (
                <div className="flex flex-col gap-3 mt-4">
                  <Link onClick={() => setIsMenuOpen(false)} href="/login" className="text-center font-bold text-slate-600 p-3 border rounded-xl">Login</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="/signup" className="text-center font-bold text-white bg-emerald-800 p-3 rounded-xl">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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