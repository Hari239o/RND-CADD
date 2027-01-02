'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface HeaderProps {
  activeStream?: string;
  onSelectStream?: (stream: any) => void;
  onOpenEnrollModal?: () => void;
}

const NAV_ITEMS = [
  { id: 'all', label: 'All Programs' },
  { id: 'civil', label: 'Civil & BIM' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'eee', label: 'Electrical' },
  { id: 'interior', label: 'Interior' },
  { id: 'piping', label: 'Piping' },
  { id: 'ppm', label: 'PPM' },
];

const DISCIPLINE_ITEMS = NAV_ITEMS.slice(1);

function getDisciplineIcon(id: string) {
  switch (id) {
    case 'civil':
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01" />
        </svg>
      );
    case 'mechanical':
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'eee':
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case 'interior':
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zm0 7a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7zM4 16a1 1 0 011-1h6a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3z" />
        </svg>
      );
    case 'piping':
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h6a2 2 0 012 2v6a2 2 0 002 2h6M4 7V5m0 2v2m16 8v-2m0 2v2M9 12h6" />
        </svg>
      );
    case 'ppm':
    default:
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      );
  }
}

export const Header: React.FC<HeaderProps> = ({
  activeStream = 'all',
  onSelectStream,
  onOpenEnrollModal,
}) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDropdownOpen, setAuthDropdownOpen] = useState(false);
  const [desktopAuthDropdownOpen, setDesktopAuthDropdownOpen] = useState(false);
  const authDropdownRef = useRef<HTMLDivElement>(null);
  const desktopAuthDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncUser = () => {
      try {
        if (typeof window !== 'undefined') {
          // Check this window's isolated session first!
          const sessionStored = sessionStorage.getItem('rnd_cadd_user');
          if (sessionStored) {
            setCurrentUser(JSON.parse(sessionStored));
            return;
          }
          const stored = localStorage.getItem('rnd_cadd_user');
          if (stored) {
            setCurrentUser(JSON.parse(stored));
          } else {
            setCurrentUser(null);
          }
        }
      } catch {
        setCurrentUser(null);
      }
    };
    syncUser();
    window.addEventListener('storage', syncUser);
    window.addEventListener('focus', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('focus', syncUser);
    };
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (authDropdownRef.current && !authDropdownRef.current.contains(e.target as Node)) {
        setAuthDropdownOpen(false);
      }
      if (desktopAuthDropdownRef.current && !desktopAuthDropdownRef.current.contains(e.target as Node)) {
        setDesktopAuthDropdownOpen(false);
      }
    };
    if (authDropdownOpen || desktopAuthDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [authDropdownOpen, desktopAuthDropdownOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer and dropdowns on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setAuthDropdownOpen(false);
        setDesktopAuthDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isStudent = currentUser?.role === 'student';
  const isAdmin = currentUser?.role === 'admin';

  const handleSignOut = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('rnd_cadd_user');
        sessionStorage.removeItem('rnd_cadd_role');
        sessionStorage.removeItem('rnd_cadd_student_session');
        sessionStorage.removeItem('rnd_cadd_admin_session');
        try {
          const local = localStorage.getItem('rnd_cadd_user');
          if (local && JSON.parse(local).email === currentUser?.email) {
            localStorage.removeItem('rnd_cadd_user');
            localStorage.removeItem('rnd_cadd_role');
          }
        } catch {}
        setCurrentUser(null);
        window.location.href = '/signin';
      }
    } catch {
      // ignore
    }
  };

  const handleStreamClick = (streamId: string) => {
    setMobileMenuOpen(false);
    if (onSelectStream) {
      requestAnimationFrame(() => onSelectStream(streamId));
    } else if (typeof window !== 'undefined') {
      window.location.href = `/?stream=${streamId}#revealed-courses`;
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        {/* Expanded Width & Luxurious Length Container */}
        <div className="w-full px-2.5 sm:px-6 lg:px-8 max-w-[1600px] mx-auto pt-2.5 sm:pt-4 lg:pt-4 pointer-events-auto">
          <div
            className="bg-white lg:bg-white/95 lg:backdrop-blur-md rounded-full border border-slate-200/90 shadow-[0_6px_20px_-6px_rgba(15,23,42,0.12)] lg:shadow-[0_12px_36px_-6px_rgba(15,23,42,0.1),0_2px_8px_rgba(15,23,42,0.04)] px-3 min-[380px]:px-3.5 sm:px-6 lg:px-8 xl:px-10 py-1.5 sm:py-2.5 lg:py-2.5 xl:py-3 flex items-center justify-between gap-1.5 min-[380px]:gap-2 sm:gap-4 xl:gap-8 min-h-[56px] sm:min-h-[72px] md:min-h-[78px] lg:min-h-[86px] xl:min-h-[94px]"
          >
            {/* Prominent Official RND CADD Logo & Company Identity - Enlarged for Premium Impact */}
            <Link href="/" className="flex items-center shrink-0 group py-0.5 lg:py-1 [touch-action:manipulation]" aria-label="RND CADD Home">
              <img
                src="/logo.png"
                alt="RND CADD Training Institute"
                className="h-9 min-[380px]:h-10 sm:h-12 md:h-14 lg:h-18 xl:h-20 w-auto object-contain transition-transform duration-200 group-hover:scale-103 drop-shadow-xs"
              />
            </Link>

            {/* Stream Navigation Switcher with Clean White Sliding Pill (Desktop Only) */}
            <nav
              onMouseLeave={() => setHoveredTab(null)}
              className="hidden lg:flex items-center justify-center p-1 bg-slate-100/80 rounded-full relative border border-slate-200/70 shadow-xs"
              aria-label="Desktop Stream Navigation"
            >
              {NAV_ITEMS.map((item) => {
                const isSelected = activeStream === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectStream(item.id)}
                    onMouseEnter={() => setHoveredTab(item.id)}
                    className="relative px-3.5 xl:px-4 py-1.5 xl:py-2 rounded-full text-xs xl:text-[13px] font-semibold tracking-normal cursor-pointer select-none whitespace-nowrap focus:outline-none transition-colors"
                  >
                    {/* Framer Motion Active Clean White Sliding Pill */}
                    {isSelected && (
                      <motion.div
                        layoutId="activeNavTab"
                        className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-slate-200/80"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}

                    {/* Framer Motion Hover Highlight Indicator */}
                    {hoveredTab === item.id && !isSelected && (
                      <motion.div
                        layoutId="hoverNavTab"
                        className="absolute inset-0 rounded-full bg-slate-200/50"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}

                    <span
                      className={`relative z-10 transition-colors duration-200 flex items-center gap-1.5 ${
                        isSelected
                          ? 'text-slate-900 font-bold'
                          : 'text-slate-600 hover:text-slate-900 font-medium'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#EE2C3C]"></span>}
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Desktop CTAs */}
            <div className="hidden lg:flex items-center space-x-2 sm:space-x-2.5 shrink-0">
              {isStudent ? (
                <>
                  {/* Active Jobs Portal Button */}
                  <Link
                    href="/jobs"
                    className="relative group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-[#EE2C3C] text-white text-xs font-bold tracking-wide uppercase transition-all duration-200 shadow-xs active:scale-95"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Jobs</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/20 text-white">
                      LIVE
                    </span>
                  </Link>

                  {/* Logged-in Student Portal Link */}
                  <Link
                    href={currentUser?.email ? `/portal/student?email=${encodeURIComponent(currentUser.email)}` : '/portal/student'}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 hover:text-[#EE2C3C] border border-slate-200 hover:border-[#EE2C3C] bg-white transition-all shadow-2xs hover:shadow-xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>{currentUser?.name ? currentUser.name.split(' ')[0] : 'STUDENT'} (PORTAL)</span>
                  </Link>

                  {/* Quick Sign Out Button */}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    Sign Out
                  </button>
                </>
              ) : isAdmin ? (
                <>
                  <Link
                    href="/portal/admin"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-[#15304C] hover:bg-[#0F2038] transition-all shadow-xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                    <span>ADMIN DASHBOARD</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="relative" ref={desktopAuthDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDesktopAuthDropdownOpen(!desktopAuthDropdownOpen)}
                    className="px-4 py-2 rounded-full text-xs xl:text-[13px] font-bold bg-[#15304C] hover:bg-[#0F2038] text-white transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-95"
                    aria-expanded={desktopAuthDropdownOpen}
                  >
                    <svg className="w-3.5 h-3.5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    <span>Sign In / Sign Up</span>
                    <svg className={`w-3 h-3 text-slate-300 transition-transform duration-200 ${desktopAuthDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  <AnimatePresence>
                    {desktopAuthDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-2 z-50 overflow-hidden"
                      >
                        <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student Portal Access</p>
                        </div>
                        <Link
                          href="/signin"
                          onClick={() => setDesktopAuthDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-800 transition-colors group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 group-hover:text-[#EE2C3C] transition-colors">Sign In</p>
                            <p className="text-[10px] text-slate-500 font-medium">Log into existing student account</p>
                          </div>
                        </Link>

                        <Link
                          href="/signup"
                          onClick={() => setDesktopAuthDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-red-50/50 hover:bg-red-50 text-[#EE2C3C] transition-colors group cursor-pointer mt-1 border border-red-100/60"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#EE2C3C] text-white flex items-center justify-center shadow-xs">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.375 12.375 0 014 19.235z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#EE2C3C]">Sign Up</p>
                            <p className="text-[10px] text-slate-600 font-medium">New student registration</p>
                          </div>
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Mobile / Tablet Controls (< lg) - Jobs shown ONLY when signed up, otherwise Sign In / Sign Up dropdown */}
            <div className="flex lg:hidden items-center gap-1.5 sm:gap-2.5 shrink-0">
              {currentUser ? (
                /* Show Jobs button ONLY once student is signed up/signed in */
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 min-[380px]:px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-slate-900 active:bg-[#EE2C3C] text-white text-[11px] min-[380px]:text-xs font-bold tracking-wide uppercase shadow-sm active:scale-95 transition-transform duration-100 [touch-action:manipulation]"
                  title="Verified Jobs Portal"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>Jobs</span>
                </Link>
              ) : (
                /* In place of Jobs: Sign In / Sign Up Dropdown */
                <div className="relative" ref={authDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setAuthDropdownOpen(!authDropdownOpen)}
                    className="inline-flex items-center gap-1 min-[380px]:gap-1.5 px-2.5 min-[380px]:px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-[#15304C] active:bg-[#0F2038] text-white text-[11px] min-[380px]:text-xs font-bold tracking-wide transition-transform duration-100 shadow-sm active:scale-95 cursor-pointer [touch-action:manipulation] whitespace-nowrap"
                    aria-expanded={authDropdownOpen}
                    aria-haspopup="true"
                    aria-label="Sign In or Sign Up"
                  >
                    <svg className="w-3.5 h-3.5 text-slate-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    <span>Sign In / Up</span>
                    <svg className={`w-3 h-3 text-slate-300 shrink-0 transition-transform duration-150 ${authDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  {/* Fast GPU-composited Mobile Dropdown Menu */}
                  <div
                    className={`absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 origin-top-right transition-[opacity,transform,visibility] duration-150 ease-out ${
                      authDropdownOpen
                        ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto visible'
                        : 'opacity-0 scale-95 -translate-y-1 pointer-events-none invisible'
                    }`}
                  >
                    <div className="px-2.5 py-1.5 border-b border-slate-100 mb-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student Account</p>
                    </div>
                    <Link
                      href="/signin"
                      onClick={() => setAuthDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl active:bg-slate-100 hover:bg-slate-50 text-slate-800 transition-colors group cursor-pointer [touch-action:manipulation]"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-900">Sign In</p>
                        <p className="text-[10px] text-slate-500 font-medium">Existing student login</p>
                      </div>
                    </Link>

                    <Link
                      href="/signup"
                      onClick={() => setAuthDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-red-50/70 active:bg-red-100 text-[#EE2C3C] transition-colors group cursor-pointer mt-1 border border-red-100 [touch-action:manipulation]"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#EE2C3C] text-white flex items-center justify-center shadow-sm shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.375 12.375 0 014 19.235z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-[#EE2C3C]">Sign Up</p>
                        <p className="text-[10px] text-slate-600 font-medium">Create new account</p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}

              {/* Mobile Drawer Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="w-9 h-9 min-[380px]:w-10 min-[380px]:h-10 sm:w-11 sm:h-11 rounded-full bg-slate-100 active:bg-slate-200 text-slate-800 flex items-center justify-center transition-transform duration-100 focus:outline-none cursor-pointer border border-slate-200 active:scale-95 [touch-action:manipulation]"
                aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
              >
                <svg className="w-[18px] h-[18px] min-[380px]:w-5 min-[380px]:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h16" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 17h10" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Fast Slide-Over Navigation Drawer (GPU CSS Transform - Zero Lag) */}
      <div
        id="mobile-nav-drawer"
        className={`fixed inset-0 z-[100] lg:hidden ${
          mobileMenuOpen
            ? 'visible pointer-events-auto [transition:visibility_0ms_linear_0ms]'
            : 'invisible pointer-events-none [transition:visibility_0ms_linear_150ms]'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        {/* Lightweight Scrim Backdrop */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-slate-950/55 transition-opacity duration-150 ease-out will-change-[opacity] ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Responsive Sheet Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={`absolute inset-y-0 right-0 w-[min(92vw,384px)] h-full max-h-[100dvh] bg-[#F8FAFC] shadow-2xl flex flex-col border-l border-slate-200 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Sticky Top Brand Bar */}
          <div className="shrink-0 bg-white border-b border-slate-200/90 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-3.5 flex items-center justify-between gap-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 min-w-0 [touch-action:manipulation]"
            >
              <img src="/logo.png" alt="RND CADD" className="h-9 w-auto object-contain shrink-0" />
              <div className="min-w-0">
                <span className="text-[13px] font-extrabold text-[#15304C] uppercase tracking-wide block leading-tight truncate">
                  RND CADD
                </span>
                <span className="text-[11px] text-slate-500 font-medium block leading-tight mt-0.5 truncate">
                  Ameerpet Campus
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="w-9 h-9 rounded-full bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-100 active:scale-90 [touch-action:manipulation]"
              aria-label="Close Menu"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 sm:px-4 py-4 space-y-4">
            {/* Account Card */}
            {currentUser ? (
              <div className="rounded-2xl bg-[#15304C] text-white shadow-sm overflow-hidden">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 text-white flex items-center justify-center font-extrabold text-sm uppercase shrink-0">
                      {(currentUser.name || currentUser.email || 'U').charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-white truncate block">
                        {currentUser.name || currentUser.email}
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">
                          {currentUser.role || 'Student'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={isAdmin ? '/portal/admin' : (currentUser?.email ? `/portal/student?email=${encodeURIComponent(currentUser.email)}` : '/portal/student')}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3.5 py-2 rounded-xl bg-[#EE2C3C] active:bg-[#D71E2E] text-white text-xs font-bold shrink-0 transition-transform duration-100 shadow-sm active:scale-95 [touch-action:manipulation]"
                  >
                    Dashboard
                  </Link>
                </div>

                {/* Integrated Jobs Row for Signed-In Users */}
                <Link
                  href="/jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 bg-white/10 active:bg-white/15 border-t border-white/10 transition-colors [touch-action:manipulation]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-white truncate">Jobs &amp; Placement Board</span>
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#EE2C3C] text-white uppercase shrink-0">
                      LIVE
                    </span>
                  </div>
                  <svg className="w-4 h-4 text-slate-200 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200/90 p-3 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.12em] mb-2.5 px-0.5">
                  Student &amp; Alumni Access
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/signin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-xl bg-slate-50 active:bg-slate-100 border border-slate-200 text-xs font-bold text-[#15304C] transition-transform duration-100 active:scale-[0.97] [touch-action:manipulation]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-xl bg-[#EE2C3C] active:bg-[#D71E2E] text-white text-xs font-bold shadow-sm transition-transform duration-100 active:scale-[0.97] [touch-action:manipulation]"
                  >
                    Sign Up Free
                  </Link>
                </div>
              </div>
            )}

            {/* Engineering Programs - Clean Featured + 2-Column Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.12em]">
                  Engineering Programs
                </span>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-full">
                  {NAV_ITEMS.length} Tracks
                </span>
              </div>

              {/* Featured Full-Width "All Programs" Button */}
              <button
                type="button"
                onClick={() => handleStreamClick('all')}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl border text-left transition-transform duration-100 cursor-pointer active:scale-[0.98] [touch-action:manipulation] ${
                  activeStream === 'all'
                    ? 'bg-[#EE2C3C] border-[#EE2C3C] text-white shadow-sm'
                    : 'bg-white border-slate-200/90 text-slate-900 shadow-sm active:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      activeStream === 'all'
                        ? 'bg-white/20 text-white'
                        : 'bg-red-50 text-[#EE2C3C]'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-bold block leading-tight">All Programs</span>
                    <span
                      className={`text-[11px] block leading-tight mt-0.5 ${
                        activeStream === 'all' ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      Browse full course catalog
                    </span>
                  </div>
                </div>
                {activeStream === 'all' ? (
                  <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </button>

              {/* 2-Column App-Style Discipline Grid (Zero Truncation Down to 320px) */}
              <div className="grid grid-cols-2 gap-2.5">
                {DISCIPLINE_ITEMS.map((item) => {
                  const isSelected = activeStream === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleStreamClick(item.id)}
                      className={`min-h-[72px] flex flex-col items-start justify-between gap-2 p-3 rounded-2xl border text-left transition-transform duration-100 cursor-pointer active:scale-[0.97] [touch-action:manipulation] ${
                        isSelected
                          ? 'bg-[#EE2C3C] border-[#EE2C3C] text-white shadow-sm'
                          : 'bg-white border-slate-200/90 text-slate-800 shadow-sm active:bg-slate-50'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#15304C]'
                          }`}
                        >
                          {getDisciplineIcon(item.id)}
                        </div>
                        {isSelected ? (
                          <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5 text-slate-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        )}
                      </div>
                      <span className="text-[12.5px] font-bold leading-tight w-full">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Admissions & Faculty Help Card */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-3 shadow-sm flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block leading-tight truncate">
                    Admissions Desk
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium block truncate mt-0.5">
                    +91 99081 23456
                  </span>
                </div>
              </div>
              <a
                href="tel:+919908123456"
                className="min-h-[38px] px-3.5 inline-flex items-center justify-center rounded-xl bg-[#15304C] active:bg-[#0F2038] text-white text-xs font-bold shrink-0 transition-transform duration-100 active:scale-95 [touch-action:manipulation]"
              >
                Call
              </a>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="shrink-0 bg-white border-t border-slate-200/90 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] space-y-2.5">
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  handleSignOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[42px] rounded-xl border border-red-200 bg-red-50 active:bg-red-100 text-[#EE2C3C] text-xs font-bold transition-transform duration-100 cursor-pointer text-center active:scale-[0.98] [touch-action:manipulation]"
              >
                Sign Out
              </button>
            )}
            <p className="text-[10px] text-slate-400 text-center font-medium">
              RND CADD Training Institute &bull; Ameerpet, Hyderabad
            </p>
          </div>
        </aside>
      </div>
    </>
  );
};