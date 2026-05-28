"use client";

import React, { useState } from 'react';
import { supabase } from '../../utils/supabase/client';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccess(true);
        // Force routing back to Homepage dashboard as requested
        setTimeout(() => {
          window.location.href = '/';
        }, 800);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected system error occurred during authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) setErrorMsg(error.message);
    } catch (err: any) {
      setErrorMsg(err.message || "OAuth redirection aborted.");
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] font-sans flex flex-col justify-center items-center px-4 py-12 selection:bg-[#F5C518] selection:text-black">
      {/* Container Box */}
      <div className="w-full max-w-md bg-[#1A1A1A] p-8 rounded-lg border border-neutral-800 shadow-2xl space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="w-10 h-10 rounded bg-[#F5C518] flex items-center justify-center text-black font-black text-lg shadow-md">
              AB
            </span>
            <span className="font-sans font-black text-2xl tracking-wider text-[#FFFFFF]">
              ANIME<span className="text-[#F5C518] font-black">BRIEF</span>
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white mt-4">Sign in</h1>
          <p className="text-xs text-[#B3B3B3]">Sign in to manage and keep track of your anime briefs</p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-center text-xs text-red-400 font-medium animate-fade-in animate-[flash_0.3s_ease-out]">
            {errorMsg}
          </div>
        )}

        {success ? (
          <div className="bg-[#2A2A2A] border border-[#F5C518]/30 rounded-lg p-6 text-center space-y-3 animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-[#F5C518]/10 text-[#F5C518] flex items-center justify-center mx-auto text-xl font-black">
              ✓
            </div>
            <h3 className="text-base font-bold text-white">Access Granted</h3>
            <p className="text-xs text-[#B3B3B3]">
              Authentication handshake successful. Returning to home timeline...
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            {/* Email Address */}
            <div className="space-y-1.55">
              <label htmlFor="login-email" className="block text-xs font-bold text-white uppercase tracking-wider">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                required
                disabled={isLoading}
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#2A2A2A] text-white text-sm px-3.5 py-2.5 rounded border border-neutral-800 focus:outline-none focus:border-[#F5C518] focus:ring-1 focus:ring-[#F5C518] transition-all placeholder:text-neutral-500 disabled:opacity-50"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="login-password" className="block text-xs font-bold text-white uppercase tracking-wider">Password</label>
              </div>
              <input
                id="login-password"
                type="password"
                name="password"
                required
                disabled={isLoading}
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-[#2A2A2A] text-white text-sm px-3.5 py-2.5 rounded border border-neutral-800 focus:outline-none focus:border-[#F5C518] focus:ring-1 focus:ring-[#F5C518] transition-all placeholder:text-neutral-500 disabled:opacity-50"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F5C518] hover:bg-[#E2B616] active:bg-[#C9A111] text-black font-black text-sm uppercase tracking-wider py-3 rounded font-sans transition-all cursor-pointer shadow-md disabled:opacity-55"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-neutral-800"></div>
              <span className="flex-shrink mx-4 text-[10px] text-neutral-500 font-bold tracking-widest uppercase">OR</span>
              <div className="flex-grow border-t border-neutral-800"></div>
            </div>

            {/* Social Button Google */}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleGoogleSignIn}
              className="w-full bg-transparent hover:bg-[#2A2A2A] text-white hover:text-white font-bold text-xs py-2.5 px-4 rounded border border-neutral-805 transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </form>
        )}

        {/* Form Footer */}
        <div className="pt-4 border-t border-neutral-800 text-center">
          <p className="text-xs text-[#B3B3B3]">
            New to Anime Brief?{' '}
            <a
              href="/signup"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = '/signup';
              }}
              className="text-[#F5C518] font-bold hover:underline cursor-pointer"
            >
              Create an account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
