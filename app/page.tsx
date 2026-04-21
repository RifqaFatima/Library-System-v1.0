"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
// import { Search } from 'lucide-react'; // Added for the icon

export default function Home() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSem, setSelectedSem] = useState('All');
  const [searchQuery, setSearchQuery] = useState(''); 
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    fetchBooks();
    checkUserRole();
  }, [selectedDept, selectedSem]);

  async function checkUserRole() {
    //supabase lib fn to chekc the browser's cookies to see if someone is logged in
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('members')
        .select('role')
        .eq('id', user.id)
        .maybeSingle(); //expect 0 or 1 row back
      if (data) setUserRole(data.role.toLowerCase());
    }
  }

  async function fetchBooks() {
    setLoading(true);
    let query = supabase.from('books').select('*').order('title', { ascending: true });
    
    if (selectedDept !== 'All') query = query.eq('department', selectedDept);
    if (selectedSem !== 'All') query = query.eq('semester', parseInt(selectedSem));
    //<select> treats value as str, parseInt to convert to number for DB query
    const { data } = await query;
    if (data) setBooks(data);
    setLoading(false);
  }

  // Filter books based on search query (Title or Author)
  //? is optional chaining to prevent errors if title or author is null/undefined
  const filteredBooks = books.filter(book => 
    book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // const isAdmin = userRole === 'admin';
  // const isStaff = userRole === 'staff' || isAdmin;

  const isAdmin = userRole === 'admin';
const isStaff = userRole === 'staff';

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Filters Section */}
        <div className="flex flex-wrap items-end gap-4 mb-10 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          
          {/* NEW SEARCH BAR */}
          <div className="flex flex-col gap-1 flex-1 min-w-[300px]">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Search Books</label>
            <div className="relative">
              
              <input 
                type="text"
                placeholder="Search by title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg w-full text-slate-800 bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Department</label>
            <select 
              className="border border-slate-300 p-2.5 rounded-lg w-64 text-slate-800 bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none"
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="All">All Departments</option>
              <option value="Computer">Computer Engineering</option>
              <option value="Mechanical">Mechanical Engineering</option>
              <option value="General">Applied Sciences</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Semester</label>
            <select 
              className="border border-slate-300 p-2.5 rounded-lg w-40 text-slate-800 bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none" 
              onChange={(e) => setSelectedSem(e.target.value)}
            >
              <option value="All">All Sems</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-900"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBooks.map((book) => (
              <div 
                key={book.id} 
                className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-slate-100 flex flex-col h-full"
              >
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md mb-3 inline-block uppercase tracking-wider">
                    {book.department}
                  </span>
                  <h2 className="text-xl font-bold text-slate-800 group-hover:text-emerald-900 transition-colors leading-tight">
                    {book.title}
                  </h2>
                  <p className="text-slate-500 mt-1 italic">by {book.author}</p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-50 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-400">Sem {book.semester}</span>
                    
                    <div className="font-bold text-sm">
                      {book.available_copies <= 0 ? (
                        <span className="text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Out of Stock</span>
                      ) : (
                        <span className="text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full ring-1 ring-emerald-200">
                          Available
                        </span>
                      )}
                    </div>
                  </div>

                  {isStaff && (
                    <div className="bg-slate-50 rounded-lg p-2 flex justify-between items-center border border-dashed border-slate-200">
                      <span className="text-[10px] font-black uppercase text-slate-500">Live Inventory</span>
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                        book.available_copies > 0 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-red-100 text-red-800'
                      }`}>
                        {book.available_copies} / {book.total_copies ?? 0}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Empty State */}
        {!loading && filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No books match your search.</p>
          </div>
        )}
      </div>
    </main>
  );
}