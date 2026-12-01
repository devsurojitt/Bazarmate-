import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, LogOut, Cloud, Check } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut, User } from '../lib/firebase';
import { syncUserProfile } from '../lib/firestoreService';

interface AuthButtonProps {
  user: User | null;
  loading: boolean;
}

export default function AuthButton({ user, loading }: AuthButtonProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await syncUserProfile(res.user);
      }
    } catch (err: unknown) {
      console.error('Sign in failed:', err);
      if (err instanceof Error) {
        setAuthError(err.message);
      } else {
        setAuthError('Sign in failed. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    setDropdownOpen(false);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] text-[13px] text-[#6B7280] dark:text-[#8E8E93]">
        <div className="w-3.5 h-3.5 border-2 border-[#007AFF] border-t-transparent rounded-full animate-spin" />
        <span className="hidden sm:inline">Connecting...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={handleSignIn}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] ios-btn-primary text-[14px] font-semibold cursor-pointer whitespace-nowrap"
          title="Sign in with Google to sync calculations & custom presets"
        >
          <LogIn className="w-4 h-4 text-white" strokeWidth={2} />
          <span>Sync / Sign In</span>
        </button>

        {authError && (
          <div className="absolute right-0 mt-1.5 w-64 p-2.5 bg-white dark:bg-[#1C1C1E] text-[#FF3B30] text-[12px] rounded-[12px] border border-[#E5E5EA] dark:border-[#38383A] shadow-lg z-50">
            {authError}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2 p-1 pr-2.5 rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className="w-6 h-6 rounded-[7px] object-cover border border-[#E5E5EA] dark:border-[#38383A]"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-6 h-6 rounded-[7px] bg-[#007AFF] text-white flex items-center justify-center text-[12px] font-semibold">
            {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
          </div>
        )}
        <div className="flex items-center gap-1 text-[13px] text-[#1C1C1E] dark:text-white font-medium max-w-[100px] truncate">
          <span className="truncate">{user.displayName?.split(' ')[0] || 'User'}</span>
          <Cloud className="w-3.5 h-3.5 text-[#007AFF] shrink-0" strokeWidth={2} />
        </div>
      </button>

      <AnimatePresence>
        {dropdownOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[14px] shadow-xl z-50 overflow-hidden divide-y divide-[#E5E5EA] dark:divide-[#38383A]"
          >
            <div className="px-3.5 py-2.5">
              <p className="text-[14px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                {user.displayName || 'Signed In User'}
              </p>
              <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] truncate">
                {user.email}
              </p>
            </div>

            <div className="px-3.5 py-2 flex items-center gap-2 text-[12px] text-[#34C759] font-medium">
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>Cloud Sync Active</span>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-[14px] font-medium text-[#FF3B30] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={2} />
              <span>Sign Out</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
