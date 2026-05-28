'use client';

import React, { useState, useEffect } from 'react';
import { Star, Flame, Play, Clock, Sparkles, Tv, TrendingUp, ChevronRight, Bookmark, Film } from 'lucide-react';
import { fetchAniListTrending, fetchAniListPopular, fetchAniListAiringSchedule, AiringScheduleItem } from '../src/utils/anilistApi';
import { proxiedImageUrl } from '../src/utils/imageProxy';
import { Anime } from '../src/types';
import AnimeNews from '../src/components/AnimeNews';
import SimulpubAlert from '../src/components/SimulpubAlert';

export default function AnimeBriefDashboardPage() {
  const [trendingList, setTrendingList] = useState<Anime[]>([]);
  const [popularList, setPopularList] = useState<Anime[]>([]);
  const [airingSchedules, setAiringSchedules] = useState<AiringScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [heroIndex, setHeroIndex] = useState<number>(0);
  const [activeAiringTab, setActiveAiringTab] = useState<'all' | 'soon'>('all');

  // Load 100% AniList Data
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [trending, popular, airing] = await Promise.all([
          fetchAniListTrending(12).catch(() => []),
          fetchAniListPopular(12).catch(() => []),
          fetchAniListAiringSchedule().catch(() => [])
        ]);
        setTrendingList(trending);
        setPopularList(popular);
        setAiringSchedules(airing);
      } catch (err) {
        console.error("Data fetch exception on Next.js template load:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Automatic hero slider cycle (Every 8 seconds)
  useEffect(() => {
    if (trendingList.length === 0) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % Math.min(trendingList.length, 5));
    }, 8000);
    return () => clearInterval(interval);
  }, [trendingList]);

  // Handle Airing schedules filtering
  const now = Math.floor(Date.now() / 1000);
  const filteredAiring = airingSchedules.filter(item => {
    if (activeAiringTab === 'soon') return item.airingAt - now > 0 && item.airingAt - now <= 12 * 3600;
    return true;
  });

  const heroSlides = trendingList.slice(0, 5);
  const activeHero = heroSlides[heroIndex] || null;

  // Glitch fix fallback for background/side image
  const backgroundBannerImage = activeHero
    ? (activeHero.bannerUrl || activeHero.banner_image || activeHero.images?.jpg?.large_image_url || activeHero.images?.jpg?.image_url)
    : "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200";

  return (
    <div className="min-h-screen bg-black text-[#F5F5F5] font-sans selection:bg-[#F5C518] selection:text-black">
      {/* Premium Hub Layout Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-12">
        
        {/* Header Block with primary highlight - 100% branding clean */}
        <header className="border-b border-neutral-900 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-display uppercase">
              ANIME<span className="text-[#F5C518]">BRIEF</span>
            </h1>
            <p className="text-neutral-400 text-sm mt-1">
              Your premium consolidated database for ratings, reviews, schedules, and global trailers.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1A1A1A] rounded-lg border border-neutral-800 text-xs text-[#F5C518] font-mono font-bold">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AL-GRAPHQL SYNCED</span>
          </div>
        </header>

        {/* TASK 1: HERO SPOTLIGHT CAROUSEL (Dynamic & Glitch Fixed) */}
        <section className="relative overflow-hidden rounded-3xl border border-neutral-900 bg-[#1A1A1A]">
          {isLoading || heroSlides.length === 0 ? (
            <div className="min-h-[380px] w-full flex flex-col items-center justify-center bg-[#1A1A1A] gap-3">
              <div className="w-10 h-10 border-4 border-black border-t-[#F5C518] rounded-full animate-spin" />
              <p className="text-neutral-500 text-xs font-mono">CALIBRATING SPOTLIGHT TRANSITS...</p>
            </div>
          ) : (
            <div 
              className="relative aspect-[16/11] xs:aspect-[16/9] md:aspect-[21/9] min-h-[385px] w-full bg-cover bg-center transition-all duration-500 flex flex-col justify-end p-6 md:p-10"
              style={{ backgroundImage: `url(${backgroundBannerImage})` }}
            >
              {/* Backing Gradient Dark Layer */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent z-1" />
              <div className="absolute inset-y-0 left-0 w-full md:w-[60%] bg-gradient-to-r from-black via-black/95 to-transparent z-1" />

              {/* Slide content details */}
              <div className="relative z-10 w-full md:max-w-xl space-y-4 text-left">
                <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-black uppercase px-2.5 py-1 bg-[#1A1A1A] text-[#F5C518] rounded-md tracking-wider border border-neutral-800">
                  <Flame size={10} className="fill-[#F5C518] text-[#F5C518]" />
                  Spotlight #{heroIndex + 1}
                </span>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-black text-white leading-tight">
                  {activeHero.title_english || activeHero.title}
                </h2>

                <p className="text-xs sm:text-sm text-neutral-300 font-medium leading-relaxed line-clamp-3">
                  {activeHero.synopsis || "No synopsis available."}
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <button className="px-5 py-2.5 bg-[#F5C518] hover:bg-[#E2B616] text-black rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-[#F5C518]/15 cursor-pointer">
                    <Play size={12} className="fill-current shrink-0" />
                    <span>Explore Details</span>
                  </button>
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-black/85 rounded-lg border border-neutral-800">
                    <Star size={12} className="text-[#F5C518] fill-[#F5C518]" />
                    <span className="text-xs font-black font-mono text-white">{(activeHero.score || 8.0).toFixed(1)}/10</span>
                  </div>
                </div>
              </div>

              {/* Slider Tracker Dots (IMDb Yellow tracker) */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {heroSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHeroIndex(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === heroIndex ? 'bg-[#F5C518] w-6 shadow-[0_0_8px_#F5C518]' : 'bg-neutral-800 hover:bg-[#F5C518]/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* TASK 2: 📺 LIVE BROADCASTS SECTION */}
        <section className="bg-[#1A1A1A] border border-neutral-900 rounded-3xl p-6 md:p-8 space-y-6 text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#F5C518]/2 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-900 pb-5 gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-sans font-black text-white flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-[#F5C518] rounded shadow-[0_0_8px_#F5C518]" />
                📺 LIVE BROADCASTS
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Real-time premium streaming release calendar fetched directly from public satellite broadcasts.
              </p>
            </div>

            <div className="flex bg-[#000000] p-1 rounded-xl border border-neutral-850 gap-1.5 self-start sm:self-auto">
              {(['all', 'soon'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveAiringTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider font-mono transition-all cursor-pointer ${
                    activeAiringTab === tab
                      ? 'bg-[#F5C518] text-black font-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {tab === 'all' ? 'All Scheduled' : 'Next 12 Hours'}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-3 border-neutral-950 border-t-[#F5C518] rounded-full animate-spin" />
              <p className="text-neutral-500 text-xs font-mono">Syncing timetable streams...</p>
            </div>
          ) : filteredAiring.length === 0 ? (
            <div className="p-10 text-center text-neutral-500 text-xs font-mono border border-dashed border-neutral-800 rounded-2xl">
              No live scheduled broadcasts matched this selector segment today.
            </div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent snap-x">
              {filteredAiring.map((item) => {
                const diff = item.airingAt - now;
                const hours = Math.floor(diff / 3600);
                const minutes = Math.floor((diff % 3600) / 60);
                const timerStr = diff <= 0 ? "Airing Now" : `${hours}h ${minutes}m`;

                return (
                  <div
                    key={item.id}
                    className="snap-start shrink-0 w-[240px] bg-black border border-neutral-900 hover:border-[#F5C518] rounded-2xl p-4 flex flex-col space-y-3 cursor-pointer group transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-neutral-950 border border-neutral-900">
                      <img
                        src={item.bannerUrl || item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-grow flex flex-col justify-between space-y-2">
                      <h3 className="text-xs font-black text-white group-hover:text-[#F5C518] transition-colors leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      {/* TASK 2: Badge styled in dark gray with IMDb Yellow text */}
                      <div className="bg-[#1A1A1A] rounded-lg p-2 flex items-center gap-2 border border-neutral-900">
                        <Clock size={11.5} className="text-[#F5C518] shrink-0" />
                        <span className="text-[10px] text-[#F5C518] font-black font-mono tracking-tight uppercase">
                          {diff <= 0 ? `Ep ${item.episode} Airing Now` : `Ep ${item.episode} airing in ${timerStr}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* TASK 4: 📰 LATEST INDUSTRY NEWS CONTAINER */}
        <section className="bg-[#1A1A1A] border border-neutral-900 rounded-3xl p-6 md:p-8 space-y-6 text-left relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#F5C518]/2 blur-[80px] rounded-full pointer-events-none" />
          <AnimeNews />
        </section>

        {/* Weekly Shonen Jump Simulpub Alert Banner */}
        <SimulpubAlert />

        {/* TASK 3: GLOBAL TRENDING RELEASES & POPULAR THIS WEEK GRIDS */}
        <section className="space-y-12">
          
          {/* Section A: TRENDING RELEASES Grid */}
          <div className="space-y-5 text-left">
            <div className="border-b border-neutral-900 pb-3">
              <h2 className="text-xl font-sans font-black text-white flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-[#F5C518] rounded shadow-[0_0_8px_#F5C518]" />
                TRENDING RELEASES
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                The global 6 hottest newly releasing anime calculated via AniList active watch metrics.
              </p>
            </div>

            {isLoading || trendingList.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="aspect-[3/4] bg-[#1A1A1A] rounded-2xl animate-pulse border border-neutral-900" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {trendingList.slice(0, 6).map((anime) => {
                  const scoreVal = anime.score ? (anime.score > 10 ? anime.score / 10 : anime.score) : 7.8;
                  return (
                    <div
                      key={anime.mal_id}
                      className="group bg-[#1A1A1A] rounded-2xl overflow-hidden border border-neutral-900 hover:border-[#F5C518] transition-all duration-300 flex flex-col text-left cursor-pointer shadow-lg"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-950">
                        {!(anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url) ? (
                          <div className="absolute inset-0 bg-[#0E0E0E] flex flex-col items-center justify-center p-4 border border-neutral-850 text-center select-none">
                            <Film className="text-[#F5C518] w-5 h-5 animate-pulse mb-2" />
                            <span className="text-[9px] font-black tracking-wider text-[#F5C518] uppercase font-sans">Anime Brief</span>
                          </div>
                        ) : (
                          <img
                            src={proxiedImageUrl(anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url)}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                let placeholder = parent.querySelector('.fallback-placeholder');
                                if (!placeholder) {
                                  placeholder = document.createElement('div');
                                  placeholder.className = 'absolute inset-0 bg-[#0E0E0E] flex flex-col items-center justify-center p-4 text-center select-none fallback-placeholder';
                                  placeholder.innerHTML = `
                                    <div class="w-10 h-10 rounded-full bg-[#181818] border border-neutral-800 flex items-center justify-center mb-2 shadow-inner">
                                      <svg class="text-[#F5C518] w-4 h-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 16.5h4M17 7.5h4M17 16.5h4M3 12h18"/></svg>
                                    </div>
                                    <span class="text-[8px] font-black tracking-widest text-[#F5C518] uppercase">Anime Brief</span>
                                  `;
                                  parent.appendChild(placeholder);
                                }
                              }
                            }}
                          />
                        )}
                        <div className="absolute top-2 left-2 bg-[#000000]/85 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md border border-neutral-800 flex items-center gap-1 z-10 font-sans">
                          <Star size={11} className="text-[#F5C518] fill-[#F5C518]" />
                          <span className="text-[10px] font-black text-[#F5F5F5] font-mono">{scoreVal.toFixed(1)}/10</span>
                        </div>
                      </div>
                      <div className="p-3 flex-grow flex flex-col justify-between min-h-[90px]">
                        <div>
                          <p className="text-[8.5px] uppercase font-mono font-black text-[#F5C518] tracking-widest leading-none mb-1">
                            {anime.type || 'TV SERIES'}
                          </p>
                          <h4 className="font-sans font-black text-white text-[11px] sm:text-xs leading-snug group-hover:text-[#F5C518] transition-colors line-clamp-2">
                            {anime.title_english || anime.title}
                          </h4>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section B: POPULAR THIS WEEK Grid */}
          <div className="space-y-5 text-left">
            <div className="border-b border-neutral-900 pb-3">
              <h2 className="text-xl font-sans font-black text-white flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-[#F5C518] rounded shadow-[0_0_8px_#F5C518]" />
                POPULAR THIS WEEK
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                The global 6 most watched, favorited, scheduled, and tracked animated projects this week.
              </p>
            </div>

            {isLoading || popularList.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="aspect-[3/4] bg-[#1A1A1A] rounded-2xl animate-pulse border border-neutral-900" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {popularList.slice(0, 6).map((anime) => {
                  const scoreVal = anime.score ? (anime.score > 10 ? anime.score / 10 : anime.score) : 7.8;
                  return (
                    <div
                      key={anime.mal_id}
                      className="group bg-[#1A1A1A] rounded-2xl overflow-hidden border border-neutral-900 hover:border-[#F5C518] transition-all duration-300 flex flex-col text-left cursor-pointer shadow-lg"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-950">
                        {!(anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url) ? (
                          <div className="absolute inset-0 bg-[#0E0E0E] flex flex-col items-center justify-center p-4 border border-neutral-850 text-center select-none">
                            <Film className="text-[#F5C518] w-5 h-5 animate-pulse mb-2" />
                            <span className="text-[9.5px] font-black tracking-wider text-[#F5C518] uppercase font-sans">Anime Brief</span>
                          </div>
                        ) : (
                          <img
                            src={proxiedImageUrl(anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url)}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                let placeholder = parent.querySelector('.fallback-placeholder');
                                if (!placeholder) {
                                  placeholder = document.createElement('div');
                                  placeholder.className = 'absolute inset-0 bg-[#0E0E0E] flex flex-col items-center justify-center p-4 text-center select-none fallback-placeholder';
                                  placeholder.innerHTML = `
                                    <div class="w-10 h-10 rounded-full bg-[#181818] border border-neutral-800 flex items-center justify-center mb-2 shadow-inner">
                                      <svg class="text-[#F5C518] w-4 h-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 16.5h4M17 7.5h4M17 16.5h4M3 12h18"/></svg>
                                    </div>
                                    <span class="text-[8px] font-black tracking-widest text-[#F5C518] uppercase">Anime Brief</span>
                                  `;
                                  parent.appendChild(placeholder);
                                }
                              }
                            }}
                          />
                        )}
                        <div className="absolute top-2 left-2 bg-[#000000]/85 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md border border-neutral-800 flex items-center gap-1 z-10 font-sans">
                          <Star size={11} className="text-[#F5C518] fill-[#F5C518]" />
                          <span className="text-[10px] font-black text-[#F5F5F5] font-mono">{scoreVal.toFixed(1)}/10</span>
                        </div>
                      </div>
                      <div className="p-3 flex-grow flex flex-col justify-between min-h-[90px]">
                        <div>
                          <p className="text-[8.5px] uppercase font-mono font-black text-[#F5C518] tracking-widest leading-none mb-1">
                            {anime.type || 'TV SERIES'}
                          </p>
                          <h4 className="font-sans font-black text-white text-[11px] sm:text-xs leading-snug group-hover:text-[#F5C518] transition-colors line-clamp-2">
                            {anime.title_english || anime.title}
                          </h4>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </section>

      </div>
    </div>
  );
}
