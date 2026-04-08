import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import api from '../api';

const BLOCKS = ['A','B','C','D','E','F','G','H','J','K','L','M','N','P','Q','R','S','T'];

export default function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [hostelType, setHostelType] = useState('Mens');
  const [blockName, setBlockName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate Registration Number format (2 nums, 3 letters, 4 nums) unless admin
    const regNoPattern = /^\d{2}[A-Za-z]{3}\d{4}$/;
    if (registrationNumber.toLowerCase() !== 'admin' && !regNoPattern.test(registrationNumber)) {
      setError('Invalid Registration Number format (e.g., 24BCE0245)');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        name,
        registration_number: registrationNumber.toLowerCase() === 'admin' ? 'admin' : registrationNumber.toUpperCase(),
        room_number: roomNumber || undefined,
        hostel_type: hostelType,
        block_name: blockName
      });
      onLogin(response.data);
    } catch (err) {
      if (!err.response) {
        setError('Network Error: Could not connect to the server. Is the backend running?');
      } else {
        setError(err.response?.data?.error || 'Failed to login');
      }
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = registrationNumber.toLowerCase() === 'admin';

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200 w-full max-w-lg border border-mint-50">
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-4">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Hostel Clean Sweep</h2>
          <p className="text-slate-500 mt-2">Login to clean your room</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-center gap-2 border border-red-100">
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-transparent transition-all bg-slate-50/50"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Registration Number</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-transparent transition-all bg-slate-50/50 uppercase"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
            />
          </div>
          
          <div className={`transition-all duration-300 ${isAdmin ? 'opacity-50 pointer-events-none' : ''}`}>
             <div className="grid grid-cols-2 gap-4 mb-5">
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Hostel Type</label>
                  <select 
                    value={hostelType} 
                    onChange={e => setHostelType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 bg-slate-50/50"
                  >
                    <option value="Mens">Men's Hostel</option>
                    <option value="Womens">Women's Hostel</option>
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Block</label>
                  <select 
                    value={blockName} 
                    onChange={e => setBlockName(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 bg-slate-50/50 font-medium"
                  >
                    <option value="" disabled>Block</option>
                    {BLOCKS.map(b => (
                      <option key={b} value={b}>Block {b}</option>
                    ))}
                  </select>
               </div>
             </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Room Number <span className="text-slate-400 font-normal">(Required)</span>
              </label>
              <input
                type="text"
                required={!isAdmin}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-transparent transition-all bg-slate-50/50 uppercase"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-mint-500 hover:bg-mint-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-mint-200 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In / Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
