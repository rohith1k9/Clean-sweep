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
      {/* Header Status Widget */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center ${activeBooking ? 'bg-sky-100' : 'bg-slate-100'}`}>
            {activeBooking ? <Clock className="w-7 h-7 text-sky-500" /> : <Info className="w-7 h-7 text-slate-400" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {activeBooking ? 'Upcoming Cleaning' : 'No Cleaning Scheduled'}
            </h2>
            {activeBooking && (
              <p className="text-slate-500 font-medium">
                {format(new Date(activeBooking.date), 'EEEE, MMM do')} • {activeBooking.start_time} - {activeBooking.end_time}
              </p>
            )}
          </div>
        </div>
        
        {activeBooking && (
          <button
            onClick={() => handleCancelBooking(activeBooking.id)}
            disabled={bookingLoading}
            className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl font-semibold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-red-200 disabled:opacity-60 text-sm whitespace-nowrap"
          >
            Cancel Booking
          </button>
        )}
      </div>

      {/* Ratings Prompt */}
      {unratedBooking && (
        <div className="bg-mint-50 border border-mint-200 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-mint-800 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" /> Cleaning Completed!
              </h3>
              <p className="text-mint-600 mt-1">How was your cleaning on {format(new Date(unratedBooking.date), 'MMM do')}?</p>
            </div>
            <div className="flex gap-2 bg-white px-4 py-3 rounded-xl shadow-sm border border-mint-100">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star}
                  onClick={() => handleRate(unratedBooking.id, star)}
                  className="text-slate-300 hover:text-yellow-400 hover:scale-110 transition-all focus:outline-none"
                >
                  <Star className="w-8 h-8 fill-current" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content: Booking Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-mint-500" /> Book a Slot
          </h3>
          <div className="flex bg-slate-200/50 p-1 rounded-xl">
            <button
              onClick={() => setSelectedDate(today)}
              className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === today ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate(tomorrow)}
              className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedDate === tomorrow ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Tomorrow
            </button>
          </div>
        </div>

        <div className="p-6">
          {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
          {successMsg && <div className="mb-6 p-4 bg-mint-50 text-mint-700 rounded-xl text-sm font-medium border border-mint-100">{successMsg}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {slots.map(slot => {
              const myBooking = bookings.find(b => b.slot_id === slot.id && b.date === selectedDate && b.status !== 'Cancelled');
              const isFull = !slot.available;
              
              let stateClass = "bg-white border-slate-200 hover:border-mint-300 hover:shadow-md";
              let textClass = "text-slate-700";
              let btnText = "Book Slot";
              let isDisabled = false;

              if (myBooking) {
                stateClass = "bg-mint-500 border-mint-500 shadow-md shadow-mint-200 transform-none";
                textClass = "text-white";
                btnText = myBooking.status;
                isDisabled = true;
              } else if (isFull) {
                stateClass = "bg-slate-50 border-slate-100 opacity-60";
                textClass = "text-slate-400";
                btnText = "Full";
                isDisabled = true;
              } else if (activeBooking) {
                 isDisabled = true; // Can only book one at a time
                 stateClass = "bg-slate-50 border-slate-200 opacity-60";
                 btnText = "Available";
              }

              return (
                <button
                  key={slot.id}
                  disabled={isDisabled || bookingLoading}
                  onClick={() => handleBookSlot(slot.id)}
                  className={`relative p-5 rounded-2xl border text-left transition-all ${stateClass}`}
                >
                  <div className={`text-lg font-bold mb-4 ${textClass}`}>
                    {slot.start_time} - {slot.end_time}
                  </div>
                  
                  <div className={`mt-2 py-2 w-full text-center rounded-lg text-sm font-bold transition-all ${
                    myBooking ? 'bg-white/20 text-white' : 
                    isFull ? 'bg-slate-200 text-slate-500' : 
                    isDisabled ? 'bg-slate-100 text-slate-400' :
                    'bg-mint-100 text-mint-700 group-hover:bg-mint-200'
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
