import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportIssue, setReportIssue] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (user && theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme, user]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setIsReporting(true);
    // Simulate an API call
    setTimeout(() => {
      setIsReporting(false);
      setIsReportModalOpen(false);
      setReportIssue('');
      alert('Issue reported successfully. We will look into it immediately.');
    }, 1000);
  };

  if (isLoading) return null;

  return (
    <Router>
      <div className="min-h-screen flex flex-col transition-colors duration-200">
        {user && (
          <nav className="bg-white dark:bg-slate-800 shadow-sm border-b border-mint-100 dark:border-slate-700 sticky top-0 z-50 transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex items-center">
                  <div className="flex items-center gap-2">
                    <div className="bg-white/95 dark:bg-slate-100 p-1.5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-300 flex items-center justify-center">
                      <img src="/logo.png" alt="Logo" className="h-9 sm:h-10 w-auto object-contain" onError={(e) => e.target.style.display='none'} />
                    </div>
                    <span className="font-bold text-xl text-slate-800 dark:text-white hidden sm:block">Hostel Clean Sweep</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-4">
                  <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  >
                    {theme === 'dark' ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                      </svg>
                    )}
                  </button>
                  <div className="relative">
                    <button 
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className="w-10 h-10 rounded-full bg-mint-500 text-white flex items-center justify-center font-bold text-lg hover:bg-mint-600 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
                    >
                      {user.role === 'admin' ? 'A' : user.name.charAt(0).toUpperCase()}
                    </button>

                    {isUserMenuOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-40" 
                          onClick={() => setIsUserMenuOpen(false)}
                        ></div>
                        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 z-50 overflow-hidden transform transition-all p-4">
                          <div className="text-center pb-4 border-b border-slate-100 dark:border-slate-700">
                            <div className="w-16 h-16 rounded-full bg-mint-100 dark:bg-mint-900/30 text-mint-600 dark:text-mint-400 flex items-center justify-center font-bold text-3xl mx-auto mb-2">
                              {user.role === 'admin' ? 'A' : user.name.charAt(0).toUpperCase()}
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white text-lg">
                              {user.role === 'admin' ? 'Administrator' : user.name}
                            </h3>
                          </div>
                          
                          {user.role === 'student' && (
                            <div className="py-3 space-y-2">
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 dark:text-slate-400">Reg No:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{user.registration_number}</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 dark:text-slate-400">Room:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{user.room_number}</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 dark:text-slate-400">Hostel/Block:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{user.hostel_type === 'Mens' ? 'MH' : 'WH'} - {user.block_name}</span>
                              </div>
                            </div>
                          )}
                          
                          <button 
                            onClick={handleLogout}
                            className="w-full mt-2 text-sm py-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors font-semibold"
                          >
                            Logout
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </nav>
        )}

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <Routes>
            <Route 
              path="/login" 
              element={!user ? <Login onLogin={handleLogin} /> : <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />} 
            />
            <Route 
              path="/dashboard" 
              element={
                user?.role === 'student' ? 
                <StudentDashboard user={user} /> : 
                <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/admin" 
              element={
                user?.role === 'admin' ? 
                <AdminDashboard user={user} /> : 
                <Navigate to="/login" replace />
              } 
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>

        {/* Report Issue Floating Button */}
        {user?.role === 'student' && (
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="fixed bottom-6 left-6 z-50 bg-red-500 hover:bg-red-600 text-white p-4 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110 group focus:outline-none focus:ring-4 focus:ring-red-500 focus:ring-opacity-50"
            title="Report an Issue"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-medium ml-0 group-hover:ml-2">
              Report Issue
            </span>
          </button>
        )}

        {/* Report Issue Modal */}
        {isReportModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Report a Problem
                </h3>
                <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300 focus:outline-none"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleReportSubmit} className="p-6">
                <div className="mb-4">
                  <label htmlFor="issue" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    What's wrong?
                  </label>
                  <textarea
                    id="issue"
                    rows="4"
                    className="w-full rounded-xl border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-red-500 focus:ring-red-500 dark:focus:ring-red-400 transition-colors p-3"
                    placeholder="e.g., Cleaning staff didn't arrive, poor cleaning quality, etc."
                    value={reportIssue}
                    onChange={(e) => setReportIssue(e.target.value)}
                    required
                  ></textarea>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isReporting || !reportIssue.trim()}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isReporting ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : (
                      'Submit Report'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}
export default App;
