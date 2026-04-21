"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const router = useRouter();

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setNotification({ type: 'error', message: authError.message });
      setLoading(false);
      return;
    }

    const { data: memberData } = await supabase
      .from('members')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (!memberData) {
      setNotification({ type: 'error', message: "Profile not found in library system." });
      setLoading(false);
      return;
    }

    setNotification({ type: 'success', message: "Login successful! Redirecting..." });
    
    // Small delay so user sees the success message
    setTimeout(() => {
      if (memberData.role === 'admin') router.push('/');
      else if (memberData.role === 'staff') router.push('/dashboard/staff');
      else router.push('/');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      {/* Custom Notification Popup */}
      {notification && (
        <div className={`fixed top-5 right-5 z-[60] flex items-center gap-3 px-6 py-4 rounded-xl shadow-xl border bg-white border-slate-200 animate-in fade-in slide-in-from-top-4 ${
          notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <h2 className="text-2xl font-bold text-emerald-900 text-center mb-2">Welcome Back</h2>
        <p className="text-slate-500 text-center mb-8 text-sm">Access your ZHCET Library account</p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
            <input 
              type="email" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} required 
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                onChange={(e) => setPassword(e.target.value)} 
              />
              <button 
                type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-emerald-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-emerald-800 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition-all flex justify-center items-center gap-2 shadow-lg shadow-emerald-900/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}