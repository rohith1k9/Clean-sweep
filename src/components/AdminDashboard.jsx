import { useState, useEffect } from 'react';
import { format, addDays } from 'date-fns';
import { Calendar, RefreshCw, CheckCircle, Clock, Star, Camera, Filter } from 'lucide-react';
import api from '../api';
import QrScanner from './QrScanner';

const BLOCKS = ['A','B','C','D','E','F','G','H','J','K','L','M','N','P','Q','R','S','T'];

export default function AdminDashboard({ user }) {
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [hostelType, setHostelType] = useState('Mens');
  const [blockName, setBlockName] = useState('A');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [scanningBooking, setScanningBooking] = useState(null);
  const [verifyError, setVerifyError] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/bookings?date=${selectedDate}&hostel_type=${hostelType}&block_name=${blockName}`);
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedDate, hostelType, blockName]);

  const updateStatus = async (id, status, verification_code = undefined) => {
    try {
      setActionLoading(id);
      setVerifyError('');
      await api.put(`/bookings/${id}/status`, { status, verification_code });
      
      if (status === 'Completed') {
        setScanningBooking(null);
      }
      
      fetchBookings();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Update failed';
      setVerifyError(errorMsg);
      // Wait 3 seconds then clear error
      setTimeout(() => setVerifyError(''), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const pending = bookings.filter(b => b.status === 'Pending');
  const inProgress = bookings.filter(b => b.status === 'In Progress');
  const completed = bookings.filter(b => b.status === 'Completed');

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="flex items-center gap-3 w-full xl:w-auto">
          <Calendar className="w-5 h-5 text-mint-500 hidden sm:block" />
          <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setSelectedDate(today)}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === today ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate(tomorrow)}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === tomorrow ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Tomorrow
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select 
              value={hostelType} 
              onChange={e => setHostelType(e.target.value)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 bg-slate-50/50 text-sm font-medium text-slate-700"
            >
              <option value="Mens">Men's Hostel</option>
              <option value="Womens">Women's Hostel</option>
            </select>
            <select 
              value={blockName} 
              onChange={e => setBlockName(e.target.value)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-mint-500 bg-slate-50/50 text-sm font-medium text-slate-700"
            >
              {BLOCKS.map(b => (
                <option key={b} value={b}>Block {b}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={fetchBookings}
            className="p-2.5 text-slate-400 hover:text-mint-600 bg-slate-50 hover:bg-mint-50 rounded-xl transition-all border border-slate-100 w-full sm:w-auto flex justify-center"
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Global Action Errors */}
      {verifyError && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 text-center animate-pulse">
          {verifyError}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Pending</p>
              <h4 className="text-2xl font-bold text-slate-800">{pending.length}</h4>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-sky-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-sky-600">In Progress</p>
              <h4 className="text-2xl font-bold text-sky-900">{inProgress.length}</h4>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 border border-mint-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-mint-100 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-mint-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-mint-600">Completed</p>
              <h4 className="text-2xl font-bold text-mint-900">{completed.length}</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Scanner Modal overlay */}
      {scanningBooking && (
        <QrScanner 
          onScanSuccess={(decodedText) => updateStatus(scanningBooking.id, 'Completed', decodedText)}
          onClose={() => setScanningBooking(null)}
          onBypass={() => updateStatus(scanningBooking.id, 'Completed', 'BYPASS')}
        />
      )}

      {/* Bookings Table View */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-700 font-semibold uppercase text-xs tracking-wider">
              <tr>
                <th className="px-6 py-4">Time Slot</th>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Room</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Feedback</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    <div>
                      <Calendar className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                      <p className="font-medium text-lg">No cleanings scheduled in {hostelType === 'Mens' ? "Men's" : "Women's"} Block {blockName} for {selectedDate}</p>
                    </div>
                  </td>
                </tr>
              )}
              
              {bookings.map(booking => (
                <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">
                    {booking.start_time} - {booking.end_time}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">
                    {booking.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-semibold border border-slate-200">
                      Rm {booking.room_number}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
                      ${booking.status === 'Pending' ? 'bg-slate-100 text-slate-600' : 
                        booking.status === 'In Progress' ? 'bg-sky-100 text-sky-700' : 
                        'bg-mint-100 text-mint-700'}`
                    }>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {booking.rating ? (
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-bold text-slate-700">{booking.rating}/5</span>
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {booking.status === 'Pending' && (
                      <button
                         onClick={() => updateStatus(booking.id, 'In Progress')}
                         disabled={actionLoading === booking.id}
                         className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-600 hover:bg-sky-100 rounded-lg text-sm font-medium transition-colors border border-sky-100"
                      >
                         <RefreshCw className="w-4 h-4" /> Start
                      </button>
                    )}
                    {booking.status === 'In Progress' && (
                      <button
                         onClick={() => setScanningBooking(booking)}
                         disabled={actionLoading === booking.id}
                         className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-mint-50 text-mint-600 hover:bg-mint-100 rounded-lg text-sm font-medium transition-colors border border-mint-100"
                      >
                         <Camera className="w-4 h-4" /> Verify QR
                      </button>
                    )}
                    {booking.status === 'Completed' && (
                       <div className="text-mint-500 font-medium flex items-center justify-end gap-1 text-sm">
                         <CheckCircle className="w-4 h-4" /> Done
                       </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
