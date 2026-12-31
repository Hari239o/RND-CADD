'use client';

import React, { useRef, useState } from 'react';
import type { StudentProjectsContent, PlacedStudentsContent } from '@/lib/site-content';

interface StudentShowcaseSectionProps {
  studentProjects?: StudentProjectsContent;
  placedStudents?: PlacedStudentsContent;
}

export const StudentShowcaseSection: React.FC<StudentShowcaseSectionProps> = ({
  studentProjects,
  placedStudents,
}) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const projects = studentProjects?.projects || [];
  const students = placedStudents?.students || [];

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  return (
    <div id="enrollment" className="w-full">
      {/* 1. PROJECTS DESIGNED BY OUR STUDENTS (2x2 Clean Gallery) */}
      {!studentProjects?.hidden && (
        <section className="w-full py-12 sm:py-16 bg-[#F4F6F9] border-t border-slate-200/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#15304C] text-center tracking-tight mb-7 sm:mb-10">
              {studentProjects?.heading || 'Projects Designed By Our Students'}
            </h2>

            {projects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {projects.map((proj, idx) => (
                  <button
                    key={proj.id || idx}
                    type="button"
                    onClick={() => setLightboxImage({ src: proj.imageUrl, alt: proj.title || 'Student Project' })}
                    className="group relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer text-left"
                  >
                    <img
                      src={proj.imageUrl}
                      alt={proj.title || 'Student CAD Project'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {proj.title && (
                      <div className="absolute inset-x-0 bottom-0 px-3.5 py-2 bg-white/95 border-t border-slate-100 text-xs font-semibold text-slate-800 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                        {proj.title}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-xs sm:text-sm text-slate-500 border border-dashed border-slate-300 rounded-xl bg-white/70">
                Upload student project images from Admin Dashboard &rarr; Website CMS &rarr; Student Projects.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. OUR PLACED STUDENTS (Smooth Horizontal Poster Carousel) */}
      {!placedStudents?.hidden && (
        <section className="w-full py-12 sm:py-16 bg-white border-t border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#15304C] text-center tracking-tight mb-7 sm:mb-10">
              {placedStudents?.heading || 'Our Placed Students'}
            </h2>

            {students.length > 0 ? (
              <div className="relative flex items-center">
                {/* Left Arrow */}
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  aria-label="Previous placed students"
                  className="hidden sm:flex absolute -left-4 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:text-[#EE2C3C] hover:border-rose-200 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>

                {/* Scrollable Track */}
                <div
                  ref={carouselRef}
                  className="flex items-stretch gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory w-full py-2 px-1"
                  style={{ WebkitOverflowScrolling: 'touch' }}
                >
                  {students.map((stu, idx) => (
                    <button
                      key={stu.id || idx}
                      type="button"
                      onClick={() =>
                        stu.imageUrl &&
                        setLightboxImage({
                          src: stu.imageUrl,
                          alt: stu.name ? `${stu.name} - ${stu.company}` : 'Placed Student',
                        })
                      }
                      className="shrink-0 w-[180px] sm:w-[215px] snap-start rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer text-left flex flex-col"
                    >
                      {stu.imageUrl ? (
                        <div className="aspect-[4/5] w-full bg-slate-50 overflow-hidden">
                          <img
                            src={stu.imageUrl}
                            alt={stu.name || 'Placed Student'}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[4/5] w-full bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
                          <img src="/logo_mark.png" alt="RND CADD" className="h-8 w-auto object-contain mb-3" />
                          <span className="text-xs font-bold text-[#EE2C3C] uppercase tracking-wider">Congratulations</span>
                          <span className="text-sm font-extrabold text-slate-900 mt-2">{stu.name}</span>
                          {stu.company && (
                            <span className="text-xs font-medium text-slate-500 mt-1">{stu.company}</span>
                          )}
                        </div>
                      )}
                      {(stu.name || stu.company) && stu.imageUrl && (
                        <div className="px-3 py-2 border-t border-slate-100 bg-white">
                          {stu.name && (
                            <div className="text-xs font-bold text-slate-900 truncate">{stu.name}</div>
                          )}
                          {stu.company && (
                            <div className="text-[11px] text-slate-500 truncate">{stu.company}</div>
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Right Arrow */}
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  aria-label="Next placed students"
                  className="hidden sm:flex absolute -right-4 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:text-[#EE2C3C] hover:border-rose-200 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="py-10 text-center text-xs sm:text-sm text-slate-500 border border-dashed border-slate-300 rounded-xl bg-slate-50/50">
                Upload placed student posters from Admin Dashboard &rarr; Website CMS &rarr; Placed Students.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Lightbox Preview Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-[#EE2C3C] font-bold cursor-pointer"
            >
              &times;
            </button>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              className="w-full max-h-[82vh] object-contain bg-white"
            />
            {lightboxImage.alt && (
              <div className="px-4 py-3 border-t border-slate-100 text-xs sm:text-sm font-semibold text-slate-800 text-center">
                {lightboxImage.alt}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
