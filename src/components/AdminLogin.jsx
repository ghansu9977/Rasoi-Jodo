import React, { useState } from 'react';

const ADMIN_ID = 'admin';
const ADMIN_PASS = 'Rasoi@2026';

export default function AdminLogin({ onSuccess, onBackToStore }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now < lockedUntil) {
      const secs = Math.ceil((lockedUntil - now) / 1000);
      setError(`Too many failed attempts. Try again in ${secs}s.`);
      return;
    }

    if (username.trim() === ADMIN_ID && password === ADMIN_PASS) {
      setError('');
      setAttempts(0);
      onSuccess();
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (nextAttempts >= 5) {
      setLockedUntil(now + 30000);
      setAttempts(0);
      setError('Too many failed attempts. Locked for 30 seconds.');
    } else {
      setError(`Invalid credentials (${5 - nextAttempts} attempts left).`);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-gutter-md py-gutter-xl">
      <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-lg space-y-gutter-md">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              shield_lock
            </span>
          </div>
          <div>
            <h1 className="font-display text-title-lg text-light-primary dark:text-dark-primary">
              Rasoi Jodo Admin
            </h1>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Authorized Mandi Dispatch Access Only
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface mb-1"
            >
              Admin ID
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin ID"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high px-3 py-2.5 text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high px-3 py-2.5 pr-10 text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPass ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-md flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                error
              </span>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
          >
            Login to Dispatch Panel
          </button>
        </form>

        <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1 underline hover:text-light-primary"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Storefront</span>
          </button>
          <span>Session protected</span>
        </div>
      </div>
    </div>
  );
}
