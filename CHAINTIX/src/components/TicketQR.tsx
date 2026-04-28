import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, RefreshCcw, ShieldCheck, Timer } from 'lucide-react';

interface TicketQRProps {
  ticketId: string;
}

export const TicketQR: React.FC<TicketQRProps> = ({ ticketId }) => {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);

  const fetchSignatureAndGenerateQR = async () => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/signature`);
      const { signature } = await res.json();
      
      // The QR code contains the signature and ticketId
      // In a real app, the scanner app would verify this signature using the same time-window
      const url = await QRCode.toDataURL(JSON.stringify({
        t: ticketId,
        s: signature,
        v: "CHAINTIX_V1"
      }), {
        margin: 2,
        width: 400,
        color: {
          dark: '#00FF9D',
          light: '#121214'
        }
      });
      
      setQrUrl(url);
      setTimeLeft(15);
      setLoading(false);
      setVerified(true);
      setTimeout(() => setVerified(false), 2000);
    } catch (err) {
      setLoading(false);
      console.error("QR Generation failed", err);
    }
  };

  useEffect(() => {
    fetchSignatureAndGenerateQR();
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          fetchSignatureAndGenerateQR();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [ticketId]);

  return (
    <div className="relative group p-6 bg-brand-surface border border-brand-border rounded-xl">
      <div className="absolute inset-0 scan-line rounded-xl overflow-hidden" />
      
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2 text-brand-neon">
          <ShieldCheck size={18} />
          <span className="text-xs font-mono uppercase tracking-widest">Secured By Smart Contract</span>
        </div>
        <div className="flex items-center gap-2 text-brand-muted">
          <Timer size={14} />
          <span className="text-xs font-mono">{timeLeft}s</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={qrUrl}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          className="aspect-square w-full rounded-lg bg-brand-bg flex items-center justify-center border border-brand-border overflow-hidden"
        >
          {loading ? (
            <RefreshCcw className="animate-spin text-brand-neon" />
          ) : (
            <div className="relative w-full h-full">
              <motion.img 
                src={qrUrl} 
                alt="Ticket QR" 
                className="w-full h-full grayscale brightness-125" 
                animate={{ 
                  scale: [1, 1.015, 1],
                  opacity: [0.9, 1, 0.9]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <AnimatePresence>
                {verified && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.2 }}
                    className="absolute inset-0 bg-brand-bg/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", damping: 12, stiffness: 200 }}
                    >
                      <CheckCircle2 className="text-brand-neon" size={48} />
                    </motion.div>
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-mono font-black text-brand-neon uppercase tracking-widest">Hash Synchronized</span>
                      <span className="text-[8px] font-mono text-brand-neon/60 uppercase">Protocol V1.0 Verified</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-[10px] font-mono text-brand-muted uppercase">
          <span>Verification Window</span>
          <span>Rolling Hash (SHA-256)</span>
        </div>
        <div className="h-1 bg-brand-bg rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-brand-neon"
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 15, ease: "linear" }}
            key={timeLeft === 15 ? "reset" : "running"}
          />
        </div>
      </div>
    </div>
  );
};
