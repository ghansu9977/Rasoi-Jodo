import React, { useState } from 'react';

export default function UserAuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  defaultLocation = 'Indore, Madhya Pradesh',
  promptMessage = '',
}) {
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState(defaultLocation);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your Kitchen / Shop / Full Name.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Please enter a PIN / password (min 4 characters).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onAuthSuccess({
        mode,
        name: name.trim(),
        phone: cleanPhone.slice(-10),
        password: password.trim(),
        location: location.trim() || defaultLocation,
      });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-sm sm:p-gutter-md bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Vendor Account Sign Up or Login"
    >
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#0E3F24] text-white flex items-center justify-between">
          <div>
            <h2 className="font-display text-title-lg">
              {mode === 'signup' ? 'Create Kitchen / Vendor Account' : 'Welcome Back'}
            </h2>
            <p className="font-label text-label-sm text-white/80 mt-0.5">
              {promptMessage || 'Sign up or login to add items & track your own orders'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high">
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-2 rounded-md font-label text-label-md transition-colors ${
                mode === 'signup'
                  ? 'bg-light-primary text-white font-semibold shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-md font-label text-label-md transition-colors ${
                mode === 'login'
                  ? 'bg-light-primary text-white font-semibold shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Kitchen / Shop / Your Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sharma Bhojnalaya"
                  className="w-full px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            <div>
              <label className="block font-label text-label-sm mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-sm mb-1">
                4+ Digit PIN / Password *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter PIN or password"
                className="w-full px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Delivery Area (Indore)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Vijay Nagar, Indore"
                  className="w-full px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            {error && (
              <p className="text-label-md font-label text-light-error dark:text-dark-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-sunrise-orange text-white font-label text-label-lg font-bold hover:brightness-95 transition-all shadow-sm disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Sign Up & Continue'
                : 'Login & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
