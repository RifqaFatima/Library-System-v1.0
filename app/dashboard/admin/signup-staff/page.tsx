"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { UserPlus, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SignupStaff() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    employeeId: '', // This will be their member_id
    department: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 1. Protection: Check if the logged-in user is actually an Admin
  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data } = await supabase.from('members').select('role').eq('id', user.id).single();
      if (data?.role?.toLowerCase() !== 'admin') {
        router.push('/'); // Boot them out if they aren't Admin
      } else {
        setIsAdmin(true);
      }
      setChecking(false);
    }
    checkAdmin();
  }, [router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 2. Create the Auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // 3. Create the Member record with role 'staff'
        const { error: dbError } = await supabase
          .from('members')
          .insert([
            {
              id: authData.user.id, // Links to Auth ID
              full_name: formData.fullName,
              email: formData.email,
              role: 'staff',
              member_id: formData.employeeId, // Using Employee ID as member_id
              department: formData.department
            }
          ]);

        if (dbError) throw dbError;
        
        setSuccess(true);
        setFormData({ email: '', password: '', fullName: '', employeeId: '', department: '' });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (checking) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-800" size={40} /></div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-8">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 font-bold text-sm transition-colors">
          <ArrowLeft size={16} /> Back to Library
        </Link>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="bg-amber-50 p-6 border-b border-amber-100 flex items-center gap-3 text-amber-800">
            <ShieldCheck size={24} />
            <div>
              <h1 className="font-black text-lg leading-tight">Admin Control</h1>
              <p className="text-xs font-bold opacity-70 italic">Registering New Staff Member</p>
            </div>
          </div>

          <form onSubmit={handleSignup} className="p-8 space-y-4">
            {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold border border-red-100">{error}</div>}
            {success && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-xs font-bold border border-emerald-100">Staff account created successfully!</div>}

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Full Name</label>
              <input required type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-900" placeholder="e.g. Dr. Sameer Khan" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Employee ID</label>
                <input required type="text" value={formData.employeeId} onChange={(e) => setFormData({...formData, employeeId: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-900" placeholder="EMP-101" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Department</label>
                <input required type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-900" placeholder="Computer" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Email Address</label>
              <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-900" />
            </div>

            <div className="space-y-1 pb-4">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Initial Password</label>
              <input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-900" />
            </div>

            <button disabled={loading} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-black transition-all">
              {loading ? <Loader2 className="animate-spin" /> : <><UserPlus size={18} /> Authorize Staff Account</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}