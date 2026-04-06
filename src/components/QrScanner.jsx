import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function QrScanner({ onScanSuccess, onClose, onBypass }) {
  const scannerRef = useRef(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner('qr-reader', {
      qrbox: { width: 250, height: 250 },
      fps: 5,
    }, false);

    scannerRef.current.render((decodedText) => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
      onScanSuccess(decodedText);
    }, () => {
      // ignore empty frames
    });

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-lg">Scan Room QR Code</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 hover:text-slate-800 font-bold transition-colors">
            ✕
          </button>
        </div>
        <div className="p-6 flex flex-col items-center">
          <p className="text-sm text-slate-500 text-center mb-4">
            Point your camera at the QR code mounted in the room to verify your presence.
          </p>
          
          <div id="qr-reader" className="w-full rounded-xl overflow-hidden shadow-inner border border-slate-200"></div>
          
          <div className="mt-6 w-full pt-4 border-t border-slate-100 text-center">
             <button 
               onClick={onBypass}
               className="text-xs font-semibold text-slate-400 hover:text-mint-600 uppercase tracking-widest transition-colors"
             >
               Developer Bypass / Simulate
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
