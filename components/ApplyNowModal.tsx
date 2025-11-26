import React, { useState, useEffect } from 'react';
import { XIcon } from './icons';

interface ApplyNowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// 👉 IMPORTANT: Correct base URL
const API_BASE_URL = "https://backend-nestinggloabl.onrender.com/api/contact";

const ApplyNowModal: React.FC<ApplyNowModalProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const response = await fetch(API_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          FullName: fullName,
          Email: email,
          PhoneNumber: phone,
          Message: "Apply Now Form Submission"         // 👉 REQUIRED BY BACKEND, but empty
        })
      });

      const data = await response.json();

      if (data.success) {
        setStatus("success");
        setFullName("");
        setEmail("");
        setPhone("");
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300">

      <div className="fixed inset-0" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-lg rounded-lg shadow-elegant p-8 md:p-10 animate-[scaleIn_0.3s_ease-out_forwards]">
        
        <button onClick={onClose} className="absolute top-4 right-4">
          <XIcon className="w-6 h-6" />
        </button>

        {status === "success" ? (
          <div className="text-center py-10">
            <h2 className="text-3xl font-semibold mb-4">Application Sent!</h2>
            <p className="mb-6">Thank you! We will contact you shortly.</p>
            <button onClick={onClose} className="w-full bg-teal-accent text-white py-3 rounded-md">
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-3xl font-semibold mb-2">Apply Now</h2>
            <p className="text-warm-gray mb-8">Begin your journey with us.</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-semibold block mb-2">Full Name</label>
                <input 
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 border rounded-md"
                />
              </div>

              <div>
                <label className="text-sm font-semibold block mb-2">Email Address</label>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border rounded-md"
                />
              </div>

              <div>
                <label className="text-sm font-semibold block mb-2">Phone Number</label>
                <input 
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 border rounded-md"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-teal-accent text-white py-3 rounded-md flex items-center justify-center"
              >
                {status === 'submitting' ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </>
        )}

      </div>

      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default ApplyNowModal;
