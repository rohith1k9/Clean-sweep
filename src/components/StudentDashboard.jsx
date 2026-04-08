import { useState, useEffect } from 'react';
import { format, addDays } from 'date-fns';
import { Clock, CheckCircle, Calendar, Star, Loader2, Info } from 'lucide-react';
import api from '../api';

export default function StudentDashboard({ user }) {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [slotsRes, bookingsRes] = await Promise.all([
        api.get(`/slots?date=${selectedDate}&hostel_type=${user.hostel_type}&block_name=${user.block_name}`),
        api.get(`/bookings?user_id=${user.id}`)
      ]);
      setSlots(slotsRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate, user.id]);

  const handleBookSlot = async (slotId) => {
    try {
      setBookingLoading(true);
      setError('');
      setSuccessMsg('');
      
      await api.post('/bookings', {
        user_id: user.id,
        slot_id: slotId,
        date: selectedDate
      });
      
      setSuccessMsg('Cleaning slot booked successfully!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to book slot');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      setBookingLoading(true);
      setError('');
      setSuccessMsg('');
      
      await api.put(`/bookings/${bookingId}/status`, { status: 'Cancelled' });
      
      setSuccessMsg('Booking cancelled successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleRate = async (bookingId, rating) => {
    try {
      await api.put(`/bookings/${bookingId}/rating`, { rating });
      fetchData();
    } catch (err) {
      setError('Failed to submit rating');
    }
  };

  const activeBooking = bookings.find(b => b.status !== 'Completed' && b.status !== 'Cancelled');
  const unratedBooking = bookings.find(b => b.status === 'Completed' && !b.rating);

  if (loading && slots.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-mint-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-6 transition-colors">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${activeBooking ? 'bg-sky-100 dark:bg-sky-900/30' : 'bg-slate-100 dark:bg-slate-700'}`}>
            {activeBooking ? <Clock className="w-7 h-7 text-sky-500 dark:text-sky-400" /> : <Info className="w-7 h-7 text-slate-400 dark:text-slate-500" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">
              {activeBooking ? 'Upcoming Cleaning' : 'No Cleaning Scheduled'}
            </h2>
            {activeBooking && (
              <p className="text-slate-500 dark:text-slate-400 font-medium transition-colors">
                {format(new Date(activeBooking.date), 'EEEE, MMM do')} • {activeBooking.start_time} - {activeBooking.end_time}
              </p>
            )}
          </div>
        </div>
        
        {activeBooking && (
          <button
            onClick={() => handleCancelBooking(activeBooking.id)}
            disabled={bookingLoading}
            className="px-5 py-2.5 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-500/20 rounded-xl font-semibold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-red-200 disabled:opacity-60 text-sm whitespace-nowrap"
          >
            Cancel Booking
          </button>
        )}
      </div>
      {unratedBooking && (
        <div className="bg-mint-50 dark:bg-mint-900/10 border border-mint-200 dark:border-mint-800/30 rounded-2xl p-6 shadow-sm transition-colors">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-mint-800 dark:text-mint-400 flex items-center gap-2 transition-colors">
                <CheckCircle className="w-5 h-5" /> Cleaning Completed!
              </h3>
              <p className="text-mint-600 dark:text-mint-500 mt-1 transition-colors">How was your cleaning on {format(new Date(unratedBooking.date), 'MMM do')}?</p>
            </div>
            <div className="flex gap-2 bg-white dark:bg-slate-800 px-4 py-3 rounded-xl shadow-sm border border-mint-100 dark:border-slate-700 transition-colors">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star}
                  onClick={() => handleRate(unratedBooking.id, star)}
                  className="text-slate-300 dark:text-slate-600 hover:text-yellow-400 dark:hover:text-yellow-400 hover:scale-110 transition-all focus:outline-none"
                >
                  <Star className="w-8 h-8 fill-current" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}


      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-4 transition-colors">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
            <Calendar className="w-5 h-5 text-mint-500 dark:text-mint-400" /> Book a Slot
          </h3>
          <div className="flex bg-slate-200/50 dark:bg-slate-700/50 p-1 rounded-xl transition-colors">
            <button
              onClick={() => setSelectedDate(today)}
              className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === today ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate(tomorrow)}
              className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === tomorrow ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Tomorrow
            </button>
          </div>
        </div>

        <div className="p-6">
          {error && <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium border border-red-100 dark:border-red-500/20">{error}</div>}
          {successMsg && <div className="mb-6 p-4 bg-mint-50 dark:bg-mint-500/10 text-mint-700 dark:text-mint-400 rounded-xl text-sm font-medium border border-mint-100 dark:border-mint-500/20">{successMsg}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {slots.map(slot => {
              const myBooking = bookings.find(b => b.slot_id === slot.id && b.date === selectedDate && b.status !== 'Cancelled');
              const isFull = !slot.available;
              
              let stateClass = "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 hover:border-mint-300 dark:hover:border-mint-500 hover:shadow-md";
              let textClass = "text-slate-700 dark:text-slate-200";
              let btnText = "Book Slot";
              let isDisabled = false;

              if (myBooking) {
                stateClass = "bg-mint-500 border-mint-500 shadow-md shadow-mint-200 dark:shadow-mint-900/20 transform-none";
                textClass = "text-white";
                btnText = myBooking.status;
                isDisabled = true;
              } else if (isFull) {
                stateClass = "bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 opacity-60";
                textClass = "text-slate-400 dark:text-slate-500";
                btnText = "Full";
                isDisabled = true;
              } else if (activeBooking) {
                 isDisabled = true;
                 stateClass = "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-60";
                 btnText = "Available";
              }

              return (
                <button
                  key={slot.id}
                  disabled={isDisabled || bookingLoading}
                  onClick={() => handleBookSlot(slot.id)}
                  className={`group relative p-5 rounded-2xl border text-left transition-all ${stateClass}`}
                >
                  <div className={`text-lg font-bold mb-4 ${textClass} transition-colors`}>
                    {slot.start_time} - {slot.end_time}
                  </div>
                  
                  <div className={`mt-2 py-2 w-full text-center rounded-lg text-sm font-bold transition-all ${
                    myBooking ? 'bg-white/20 text-white' : 
                    isFull ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400' : 
                    isDisabled ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500' :
                    'bg-mint-100 dark:bg-mint-500/20 text-mint-700 dark:text-mint-400 group-hover:bg-mint-200 dark:group-hover:bg-mint-500/30'
                  }`}>
                    {btnText}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
