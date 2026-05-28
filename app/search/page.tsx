'use client';

import React from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import AdvancedSearch from '../../src/components/AdvancedSearch';

export default function AnimeBriefSearchPage() {
  return (
    <div className="min-h-screen bg-black text-[#F5F5F5] font-sans selection:bg-[#F5C518] selection:text-black">
      
      {/* Outer Layout Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-10">
        
        {/* Navigation / Header Brand block */}
        <header className="border-b border-neutral-900 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2 text-left">
            
            {/* Simple fallback home routing trigger */}
            <a 
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-400 hover:text-[#F5C518] uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ArrowLeft size={12} />
              Back To Board Dashboard
            </a>

            <div className="flex items-center gap-3 mt-1 text-left">
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-display uppercase">
                ANIME<span className="text-[#F5C518]">BRIEF</span>
              </h1>
              <span className="bg-[#F5C518]/10 text-[#F5C518] border border-[#F5C518]/20 px-2 py-0.5 rounded text-[9px] font-black uppercase font-mono tracking-tight self-center mt-1">
                EXPLORE
              </span>
            </div>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1">
              Refined directory filters. Power searches for high ratings, seasons, and catalog formatting.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1A1A1A] rounded-lg border border-neutral-800 text-xs text-[#F5C518] font-mono font-bold">
            <span className="h-2 w-2 rounded-full bg-[#F5C518] animate-pulse" />
            <span>METRIC INDEX ACTIVE</span>
          </div>
        </header>

        {/* Central Core Advanced Filter Grid */}
        <div className="bg-[#0A0A0A] rounded-3xl border border-neutral-900 p-5 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F5C518]/1 blur-[100px] rounded-full pointer-events-none" />
          <AdvancedSearch />
        </div>

      </div>

      {/* Aesthetic Footer */}
      <footer className="bg-black border-t border-neutral-900 py-10 px-4 mt-20 text-center">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F5C518] flex items-center justify-center text-black font-black text-base shadow-md">
              AB
            </div>
            <span className="font-sans font-black text-white uppercase tracking-wider text-sm">ANIME<span className="text-[#F5C518]">BRIEF</span></span>
          </div>
          <p className="text-neutral-500 text-[10.5px] leading-relaxed max-w-md mx-auto">
            Anime Brief Advanced Search aggregates metadata from independent public databases. Developed under standard dark minimal interfaces.
          </p>
          <div className="text-[9px] font-mono text-neutral-600 font-bold uppercase tracking-wider">
            <span>v1.5.0 Premium Search Utility</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
