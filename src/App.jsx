import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (isLoading) return null;

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {user && (
          <nav className="bg-white shadow-sm border-b border-mint-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex items-center">
                  <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="Logo" className="h-12 w-auto object-contain" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-slate-600 font-medium hidden sm:inline-block">
                    {user.role === 'admin' ? 'Administrator' : `${user.name} • ${user.registration_number} • Room ${user.room_number}`}
                  </span>
                  <span className="text-slate-600 font-medium sm:hidden">
                    {user.role === 'admin' ? 'Admin' : `Room ${user.room_number}`}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="text-sm px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium"
                  >
                    Logout
                  </button>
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
      </div>
    </Router>
  );
}
export default App;
