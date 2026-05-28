import React from 'react';
import { FALLBACK_ANIME_TRENDING } from '../../../src/data';
import DetailsHero from '../../../src/components/DetailsHero';
import AnimeCast from '../../../src/components/AnimeCast';
import StaffGrid from '../../../src/components/StaffGrid';
import Footer from '../../../src/components/Footer';
import ShareCardGenerator from '../../../src/components/ShareCardGenerator';
import UserReviews from '../../../src/components/UserReviews';

// Configure force-dynamic rendering mode
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }> | { id: string };
}

// Fetch helper that queries MyAnimeList archive dataset safely with automated retries on rate limits
export async function fetchAnimeDetails(id: number, retries = 3, delayMs = 1000) {
  console.log(`[SERVER-FETCH] Initiated fetchAnimeDetails for Id: ${id}`);
  // Fetch from the exact requested Jikan endpoint
  const url = `https://api.jikan.moe/v4/anime/${id}`;
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`[SERVER-FETCH] Dispatching query to Jikan API (Attempt ${attempt}/${retries}): ${url}`);
      const res = await fetch(url);
      
      console.log(`[SERVER-FETCH] Jikan API Response Status: ${res.status} (${res.statusText})`);
      
      if (!res.ok) {
        console.error(`[SERVER-FETCH] Non-200 Response on attempt ${attempt}. Status: ${res.status}`);
        
        // Log detailed error response context if present in payload
        try {
          const errPayload = await res.clone().json();
          console.error(`[SERVER-FETCH] Error details response body:`, JSON.stringify(errPayload));
        } catch (_) {
          try {
            const errText = await res.clone().text();
            console.error(`[SERVER-FETCH] Raw response text length: ${errText.length} bytes`);
          } catch (__) {}
        }

        if (res.status === 429 && attempt < retries) {
          const backoff = delayMs * attempt * 2;
          console.warn(`[SERVER-FETCH] Rate limit (429) hit. Backing off for ${backoff}ms...`);
          await new Promise(resolve => setTimeout(resolve, backoff));
          continue;
        }
        
        break; // Stop immediately on non-retryable codes like 404 or persistent bad status
      }
      
      const json = await res.json();
      const details = json.data;
      if (details) {
        if (details.rating === 'Rx - Hentai' || details.rating?.includes('Hentai') || details.genres?.some((g: any) => g.name === 'Hentai' || g.name === 'Erotica')) {
          console.warn(`[SERVER-FETCH] SFW Filter blocked details for adult show (ID ${id})`);
          return null;
        }
        const youtubeId = details.trailer?.youtube_id;
        console.log(`[SERVER-FETCH] Successfully loaded details for ID ${id}. Trailer YT Code: ${youtubeId || 'none'}`);
        return details;
      }
      break;
    } catch (err: any) {
      console.error(`[SERVER-FETCH] System exception on attempt ${attempt} for ID ${id}:`, err?.message || err);
      if (attempt === retries) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  // Attempt curated local matching in order to avoid hard failure if network drops but ID matches a core show
  const localMatch = FALLBACK_ANIME_TRENDING.find(a => a.mal_id === id);
  if (localMatch) {
    console.log(`[SERVER-FETCH] Gracefully fell back to curated client database registry item: "${localMatch.title}"`);
    return localMatch;
  }

  console.warn(`[SERVER-FETCH] All Jikan lookup attempts and fallback registries failed. Returning null details model.`);
  return null;
}

export default async function AnimeDetailPage({ params }: PageProps) {
  // Safe async parameters resolution (Next.js 15 compliant)
  const resolvedParams = params instanceof Promise ? await params : params;
  const animeId = parseInt(resolvedParams?.id || '52991', 10);
  
  console.log(`[SERVER] Loading Anime Detail Page View. ID parsed from URL route parameter: ${animeId}`);
  const anime = await fetchAnimeDetails(animeId);

  // If anime details could not be resolved, display premium modern custom dark error block styled in Gojo Neon Cyan
  if (!anime) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#F8FAFC] font-sans flex flex-col justify-between selection:bg-[#00E5FF] selection:text-black">
        
        {/* Top return bar */}
        <div className="max-w-7xl w-full mx-auto px-4 pt-8 pb-2">
          <a 
            href="/"
            className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-white bg-[#141414] hover:bg-neutral-900 px-4 py-2 rounded-xl border border-neutral-900 hover:border-[#00E5FF]/30 transition-all font-semibold shadow-lg hover:shadow-[#00E5FF]/5 cursor-pointer"
            id="back-home-button-err"
          >
            <svg className="w-4 h-4 text-[#00E5FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Portal
          </a>
        </div>

        {/* Improved Fallback UI (Gojo Neon Cyan Style Dark Theme) */}
        <main className="max-w-xl w-full mx-auto px-4 py-20 flex-grow flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center border border-[#00E5FF]/25 shadow-[0_0_30px_rgba(0,229,255,0.08)] animate-pulse">
            <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <div className="space-y-3.5">
            <h1 className="text-xl sm:text-2xl font-sans font-black text-white uppercase tracking-wider">
              Could Not Find Details
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mx-auto leading-relaxed">
              We encountered an issue looking up information for Anime ID <span className="font-mono text-white bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded text-xs">{animeId}</span>. This occurs due to Jikan API rate-limiting thresholds (429 errors) or a catalog ID mismatch.
            </p>
          </div>

          <div className="pt-2">
            <a 
              href="/"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00E5FF] to-[#00B0FF] text-black font-sans font-black text-xs sm:text-sm px-6 py-2.5 sm:py-3 rounded-lg shadow-xl shadow-[#00E5FF]/15 transition-all hover:scale-105 active:scale-98 cursor-pointer border border-[#00E5FF]"
              id="back-to-catalog"
            >
              <span>Back to Catalog</span>
            </a>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // TASK 1 & 2: SECURE DATA RESOLUTION FOR THE TRAILER EMBED
  const embedUrl = anime?.trailer?.embed_url || 
                   anime?.data?.trailer?.embed_url || 
                   (anime?.trailer?.youtube_id ? `https://www.youtube.com/embed/${anime.trailer.youtube_id}` : '') ||
                   (anime?.data?.trailer?.youtube_id ? `https://www.youtube.com/embed/${anime.data.trailer.youtube_id}` : '');

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F8FAFC] font-sans flex flex-col justify-between selection:bg-[#00E5FF] selection:text-black">
      
      {/* Top Header / Portal Return bar */}
      <div className="max-w-7xl w-full mx-auto px-4 pt-8 pb-2 text-left">
        <a 
          href="/"
          className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-white bg-[#141414] hover:bg-neutral-900 px-4 py-2 rounded-xl border border-neutral-900 hover:border-[#00E5FF]/30 transition-all font-semibold shadow-lg hover:shadow-[#00E5FF]/5 cursor-pointer"
          id="back-home-button"
        >
          <svg className="w-4 h-4 text-[#00E5FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Portal
        </a>
      </div>

      {/* Main Grid flow stacking */}
      <main className="max-w-7xl w-full mx-auto px-4 py-4 space-y-12 flex-grow">
        
        {/* TASK 1: GENRE TAGS & HERO INFO */}
        <DetailsHero anime={anime} />

        {/* TASK 3: Official Trailer Header Section with premium layout */}
        <div className="space-y-5 text-left" id="official-trailer-block">
          <h2 className="text-lg md:text-xl font-sans font-black text-white flex items-center gap-2.5 pb-2 border-b border-neutral-900 relative">
            <span className="w-1.5 h-5 bg-[#00E5FF] rounded shadow-[0_0_8px_#00E5FF]" />
            🎬 Official Trailer
          </h2>

          {embedUrl ? (
            <div 
              className="group bg-[#111111] rounded-3xl border border-neutral-900 p-5 sm:p-6 space-y-4 shadow-lg hover:shadow-[0_0_20px_rgba(0,229,255,0.12)] hover:border-[#00E5FF]/40 transition-all duration-300 text-left" 
              id="trailer-player-section-page"
            >
              <h3 className="text-sm sm:text-base font-sans font-black text-white flex items-center gap-2 uppercase tracking-wider">
                <svg className="w-4 h-4 text-[#00E5FF] shrink-0 drop-shadow-[0_0_4px_#00E5FF]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                <span>Official Media Presentation</span>
              </h3>
              <div className="relative aspect-video w-full max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl bg-black border border-neutral-900 group-hover:border-[#00E5FF]/20 transition-all duration-300">
                <iframe
                  src={embedUrl}
                  title="Anime YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="w-full h-full absolute inset-0 rounded-2xl"
                />
              </div>
            </div>
          ) : (
            <div className="text-neutral-500 italic text-center p-8 border border-neutral-900 rounded-2xl bg-[#090909] backdrop-blur-md">
              No official trailer available.
            </div>
          )}
        </div>

        {/* TASK 2: CHARACTERS & VOICE CAST (Seiyuu) */}
        <AnimeCast animeTitle={anime.title_english || anime.title} />

        {/* TASK 3: STAFF PRODUCTION TEAM */}
        <StaffGrid animeTitle={anime.title_english || anime.title} />

        {/* AUTOMATED MARKETING SHARE CARD COMPONENT */}
        <ShareCardGenerator anime={anime} />

        {/* INTERACTIVE USER FEEDBACK & RATING DIALOG */}
        <UserReviews anime={anime} />

      </main>

      {/* TASK 5: PROFESSIONAL FOOTER CREDITS */}
      <Footer />

    </div>
  );
}
