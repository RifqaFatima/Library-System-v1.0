"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    email: '', password: '', fullName: '', enrollmentNo: '', dept: 'Computer'
  });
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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Create Auth User
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setNotification({ type: 'error', message: authError.message });
      setLoading(false);
      return;
    }

    if (authData.user) {
      // 2. Create Member Record (Role will default to 'student' in DB)
      const { error: memberError } = await supabase.from('members').insert({
        id: authData.user.id,
        full_name: formData.fullName,
        member_id: formData.enrollmentNo, // Note: using member_id as we discussed
        department: formData.dept,
        email: formData.email
      });

      if (memberError) {
        setNotification({ type: 'error', message: "Auth created, but profile failed: " + memberError.message });
      } else {
        setNotification({ type: 'success', message: "Account created successfully! Please login." });
        setTimeout(() => router.push('/login'), 2000);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      {/* Custom Notification Popup */}
      {notification && (
        <div className={`fixed top-5 right-5 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border transition-all animate-in slide-in-from-right-full z-50 ${
          notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full mb-3">
            <UserPlus size={24} />
          </div>
          <h2 className="text-2xl font-bold text-emerald-900">Student Registration</h2>
          <p className="text-slate-500 text-sm">Join the ZHCET Library System</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Full Name</label>
              <input type="text" placeholder="John Doe" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-slate-50"
                onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Enrollment No</label>
              <input type="text" placeholder="GP8035" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-slate-50"
                onChange={(e) => setFormData({...formData, enrollmentNo: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Department</label>
              <select className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-slate-50" 
                onChange={(e) => setFormData({...formData, dept: e.target.value})}>
                <option value="Computer">Computer Engineering</option>
                <option value="Mechanical">Mechanical Engineering</option>
                <option value="Civil">Civil Engineering</option>
                <option value="Electronics">Electronics Engineering</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">University Email</label>
              <input type="email" placeholder="student@zhcet.ac.in" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-slate-50"
                onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} required placeholder="••••••••"
                  className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-slate-50"
                  onChange={(e) => setFormData({...formData, password: e.target.value})} 
                />
                <button 
                  type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-emerald-800 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition-all flex justify-center items-center gap-2 shadow-lg mt-4"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account? <a href="/login" className="text-emerald-700 font-bold hover:underline">Log in</a>
        </p>
      </div>
    </div>
  );
}