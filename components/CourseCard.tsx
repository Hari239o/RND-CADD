'use client';

import React, { useState } from 'react';
import type { Course } from '@/lib/courses-data';
import { getCourseDynamicImage } from './CourseModal';

interface CourseCardProps {
  course: Course;
  onOpenDetails: (course: Course) => void;
  onEnroll?: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onOpenDetails, onEnroll }) => {
  const [imageError, setImageError] = useState(false);

  const handleEnrollClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('rnd_cadd_open_razorpay', {
          detail: { course },
        })
      );
      window.dispatchEvent(
        new CustomEvent('rnd_cadd_select_enroll_course', {
          detail: { courseTitle: course.title },
        })
      );
    }
    if (onEnroll) {
      onEnroll(course);
    }
  };

  const getPartnerInfo = (stream: string) => {
    const s = (stream || '').toLowerCase();
    switch (s) {
      case 'civil':
        return {
          partner: 'Autodesk & Bentley Systems',
          logoText: 'BIM',
          fallbackImg: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
        };
      case 'mechanical':
        return {
          partner: 'Dassault Systèmes & PTC',
          logoText: 'CAD',
          fallbackImg: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
        };
      case 'eee':
      case 'electrical':
        return {
          partner: 'Siemens & EPLAN Automation',
          logoText: 'E-CAD',
          fallbackImg: 'https://images.unsplash.com/photo-1581092162384-8987c1d64718?auto=format&fit=crop&w=1200&q=80',
        };
      case 'interior':
        return {
          partner: 'Chaos Group & Trimble',
          logoText: '3D-VIS',
          fallbackImg: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        };
      case 'ppm':
        return {
          partner: 'Oracle Primavera & Microsoft',
          logoText: 'PPM',
          fallbackImg: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
        };
      case 'piping':
        return {
          partner: 'Hexagon SP3D & Plant 3D',
          logoText: 'PIPE',
          fallbackImg: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
        };
      default:
        return {
          partner: 'Autodesk Certified Partner',
          logoText: 'CADD',
          fallbackImg: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
        };
    }
  };

  const partnerInfo = getPartnerInfo(course.stream || course.folder || '');
  const dynamicImage = getCourseDynamicImage(course);
  const courseImage = imageError || !course.image ? dynamicImage : course.image;

  return (
    <div
      onClick={() => onOpenDetails(course)}
      className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer w-full h-full"
    >
      <div>
        {/* Course Banner Image with Floating Circular Partner Badge */}
        <div className="relative h-44 sm:h-48 lg:h-52 w-full overflow-hidden bg-slate-100 rounded-t-2xl">
          <img
            src={courseImage}
            alt={course.title}
            onError={(e) => {
              if (!imageError) {
                setImageError(true);
              } else {
                (e.currentTarget as HTMLImageElement).src = partnerInfo.fallbackImg;
              }
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Top-Left Stream Pill */}
          <div className="absolute top-3 left-3 z-10">
            <span className="px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 text-[#131313] text-[10px] font-bold shadow-xs uppercase">
              {course.stream || 'ENGINEERING'}
            </span>
          </div>

          {/* Top-Right Course Price Pill */}
          {course.fee && (
            <div className="absolute top-3 right-3 z-10">
              <span className="px-2.5 py-1 rounded-full bg-[#EE2C3C] text-white text-[10.5px] font-bold shadow-sm">
                ₹{course.fee.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Bottom-Left RND CADD Logo */}
          <div className="absolute bottom-3 left-3 h-7 px-2 rounded-lg bg-white/95 shadow-sm border border-slate-100 flex items-center justify-center z-10">
            <img
              src="/logo_mark.png"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/logo.png';
              }}
              alt="RND CADD"
              className="h-5 w-auto object-contain"
            />
          </div>

          {/* Bottom-Right Duration Pill */}
          <div className="absolute bottom-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white/95 shadow-sm border border-slate-100 text-[10px] font-semibold text-slate-800 whitespace-nowrap">
              <svg className="w-3 h-3 text-[#EE2C3C] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{course.duration || '12 Weeks (120 Hours)'}</span>
            </span>
          </div>
        </div>

        {/* Card Content Body */}
        <div className="p-4 pb-3 space-y-1.5">
          {/* Sub-heading / Partner Info in Gray */}
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide truncate">
            {partnerInfo.partner}
          </div>

          {/* Program Title (no forced blank height) */}
          <h4 className="text-base sm:text-[17px] font-extrabold text-[#0F172A] leading-snug group-hover:text-[#EE2C3C] transition-colors line-clamp-2">
            {course.title}
          </h4>

          {/* Certification Spec */}
          <div className="flex items-center space-x-2 pt-0.5 text-xs text-slate-600 font-medium">
            <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
            <span className="text-[#0F172A] font-semibold text-xs truncate">
              {course.certification || course.level || 'Executive Diploma'}
            </span>
          </div>
        </div>
      </div>

      {/* Card Bottom Buttons Row: "View Program" & "Book / Enroll Now" */}
      <div className="px-4 pb-4 pt-1 flex items-center gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(course);
          }}
          className="flex-1 py-2.5 px-3 rounded-full border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold text-center transition-colors shadow-2xs cursor-pointer active:scale-95"
        >
          View Program
        </button>
        <button
          type="button"
          onClick={handleEnrollClick}
          className="flex-1 py-2.5 px-2.5 sm:px-3 rounded-full bg-[#EE2C3C] hover:bg-[#D20A0B] text-white text-xs font-bold text-center transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group"
          title={`Enroll in ${course.title}`}
        >
          <svg className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          <span className="truncate">Enroll &amp; Pay Online</span>
        </button>
      </div>
    </div>
  );
};
