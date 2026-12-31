'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { Course } from '@/lib/courses-data';
import { COURSES } from '@/lib/courses-data';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CourseCard } from '@/components/CourseCard';
import { CourseModal } from '@/components/CourseModal';
import { EnquiryModal, FloatingEnquiryButton } from '@/components/EnquiryModal';
import { RazorpayCheckoutModal } from '@/components/RazorpayCheckoutModal';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '@/lib/site-content';

const DOMAIN_TABS = [
  { id: 'all', label: 'All Programs', title: 'All Certified Engineering Programs' },
  { id: 'civil', label: 'Civil CADD', title: 'Civil & BIM Architecture Programs' },
  { id: 'mechanical', label: 'Mechanical', title: 'Mechanical Design & Simulation Programs' },
  { id: 'eee', label: 'Electrical (EEE)', title: 'Electrical & Automation Engineering Programs' },
  { id: 'interior', label: 'Interior', title: 'Interior Architecture & 3D Visualization' },
  { id: 'piping', label: 'Piping', title: 'Process Plant & Piping Engineering' },
  { id: 'ppm', label: 'PPM', title: 'Construction & EPC Project Management' },
];

function normalizeStream(raw: string): string {
  const s = (raw || 'all').toLowerCase().trim();
  if (s === 'electrical') return 'eee';
  if (DOMAIN_TABS.some((t) => t.id === s)) return s;
  return 'all';
}

export default function StreamCoursesPage() {
  const params = useParams();
  const router = useRouter();
  const rawStream = typeof params?.stream === 'string' ? params.stream : 'all';
  const activeStream = normalizeStream(rawStream);

  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [razorpayCourse, setRazorpayCourse] = useState<any | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryInitialCourse, setEnquiryInitialCourse] = useState('');
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    try {
      const cached = localStorage.getItem('rnd_cadd_live_courses');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setCoursesList(parsed);
          setIsLoading(false);
        }
      }
      const cachedContent = localStorage.getItem('rnd_cadd_site_content');
      if (cachedContent) {
        const parsed = JSON.parse(cachedContent);
        if (parsed && typeof parsed === 'object') {
          setSiteContent((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {}

    const loadCourses = async () => {
      try {
        const res = await fetch('/api/courses?t=' + Date.now(), { cache: 'no-store' });
        const data = await res.json();
        if (data.success && Array.isArray(data.courses)) {
          const mapped: Course[] = data.courses.map((sc: any) => {
            const auth = COURSES.find(
              (c) =>
                c.id.toLowerCase() === sc.id?.toLowerCase() ||
                c.title.toLowerCase().trim() === sc.title?.toLowerCase().trim()
            );
            const streamVal = sc.folder === 'electrical' ? 'eee' : sc.stream || sc.folder;
            const toolsList =
              Array.isArray(sc.tools) && sc.tools.length > 0
                ? sc.tools
                : typeof sc.software === 'string' && sc.software.trim()
                ? sc.software
                    .split(',')
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                : auth?.tools || ['CAD Tools'];

            const modulesList =
              Array.isArray(sc.modules) && sc.modules.length > 0
                ? sc.modules
                : Array.isArray(sc.syllabus) && sc.syllabus.length > 0
                ? sc.syllabus.map((s: string, i: number) => ({
                    number: String(i + 1).padStart(2, '0'),
                    title: s,
                    hours: 20,
                    topics: [s, 'Practical lab drafting & validation'],
                  }))
                : auth?.modules || [
                    {
                      number: '01',
                      title: sc.title || 'Course Fundamentals',
                      hours: 20,
                      topics: ['2D drafting & 3D modeling', 'Practical lab drafting & validation'],
                    },
                  ];

            const capstoneObj =
              sc.capstoneProject && sc.capstoneProject.title
                ? sc.capstoneProject
                : auth?.capstoneProject || {
                    title: `${sc.title} Live Industry Project`,
                    description: 'Real-world industrial drafting, modeling, and validation project.',
                    deliverables: ['Design Drawings', '3D CAD Model', 'Project Dossier'],
                  };

            return {
              id: sc.id || auth?.id || `course-${sc.code || Math.random().toString(36).substring(7)}`,
              code: sc.code || auth?.code || 'CAD-PRO',
              folder: sc.folder || auth?.folder,
              fee: Number(sc.fee || sc.price) || auth?.fee || 35000,
              stream: streamVal,
              title: sc.title,
              category: sc.category || auth?.category || sc.domain || 'Engineering CAD',
              tagline: sc.tagline || auth?.tagline || sc.overview || 'Industrial certified CAD/BIM course',
              duration: sc.duration || auth?.duration || '90 Days (180 Hours)',
              totalHours: Number(sc.totalHours) || auth?.totalHours || 120,
              level: sc.level || auth?.level || 'Professional Diploma',
              rating: sc.rating || auth?.rating || '4.9/5',
              enrolledStudents: sc.enrolledStudents || auth?.enrolledStudents || '450+ Trainees',
              tools: toolsList,
              image:
                sc.image &&
                !sc.image.includes('1541888946425') &&
                !sc.image.includes('1581092335397') &&
                !sc.image.includes('1504917599217')
                  ? sc.image
                  : auth?.image ||
                    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80',
              overview: sc.overview || auth?.overview || '',
              certification: sc.certification || auth?.certification || 'Autodesk & Dassault Certificate',
              careerRoles: sc.careerRoles || auth?.careerRoles || ['CAD Design Engineer'],
              prerequisites: sc.prerequisites || auth?.prerequisites || 'Diploma / B.Tech',
              capstoneProject: capstoneObj,
              modules: modulesList,
              classes: sc.classes || auth?.classes || [],
              status: sc.status || 'Active',
            } as Course;
          });
          setCoursesList(mapped);
          try {
            localStorage.setItem('rnd_cadd_live_courses', JSON.stringify(mapped));
          } catch {}
        }
      } catch (err) {
        console.error('Failed to load stream courses:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const loadSiteContent = async () => {
      try {
        const res = await fetch('/api/site-content');
        const data = await res.json();
        if (data.success && data.content) {
          setSiteContent(data.content);
        }
      } catch {}
    };

    loadCourses();
    loadSiteContent();
  }, []);

  useEffect(() => {
    const handleOpenRazorpay = (e: any) => {
      if (e.detail?.course) setRazorpayCourse(e.detail.course);
    };
    const handleOpenEnquiry = (e: any) => {
      if (e.detail?.courseTitle) setEnquiryInitialCourse(e.detail.courseTitle);
      setIsEnquiryModalOpen(true);
    };
    window.addEventListener('rnd_cadd_open_razorpay', handleOpenRazorpay);
    window.addEventListener('open-enquiry-modal', handleOpenEnquiry);
    return () => {
      window.removeEventListener('rnd_cadd_open_razorpay', handleOpenRazorpay);
      window.removeEventListener('open-enquiry-modal', handleOpenEnquiry);
    };
  }, []);

  const matchesCourseStream = (course: Course, target: string) => {
    const folder = (course.folder || course.stream || '').toLowerCase();
    if (target === 'all') return true;
    if (target === 'eee') return folder === 'electrical' || folder === 'eee';
    return folder === target;
  };

  const activeCourses = coursesList.filter((c) => {
    if ((c as any).status === 'Inactive') return false;
    if (!matchesCourseStream(c, activeStream)) return false;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.tools.some((t) => t.toLowerCase().includes(q)) ||
      c.overview.toLowerCase().includes(q)
    );
  });

  const currentDomainMeta =
    DOMAIN_TABS.find((t) => t.id === activeStream) || DOMAIN_TABS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <Header
        activeStream={activeStream}
        onSelectStream={(stream) => router.push(`/courses/${normalizeStream(stream)}`)}
        onOpenEnrollModal={() => {
          setEnquiryInitialCourse('');
          setIsEnquiryModalOpen(true);
        }}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-14 px-4 sm:px-6 lg:px-8 max-w-[1560px] mx-auto w-full space-y-6">
        {/* Clean Back & Domain Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/#upgrad-showcase"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#EE2C3C] transition-colors"
            >
              <span>&larr;</span>
              <span>Back to Domains</span>
            </Link>

            <span className="text-xs font-semibold text-[#EE2C3C] bg-rose-50 border border-rose-100 px-3 py-1 rounded-full">
              {activeCourses.length} {activeCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {currentDomainMeta.title}
            </h1>

            <div className="w-full md:w-80 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search software or course..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-[#EE2C3C] focus:bg-white focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Domain Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-0.5">
            {DOMAIN_TABS.map((tab) => {
              const count = coursesList.filter(
                (c) => (c as any).status !== 'Inactive' && matchesCourseStream(c, tab.id)
              ).length;
              const isSelected = activeStream === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => router.push(`/courses/${tab.id}`)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#EE2C3C] text-white border-[#EE2C3C]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Courses Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : activeCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {activeCourses.map((course) => (
              <div key={course.id} className="flex">
                <CourseCard
                  course={course}
                  onOpenDetails={(c) => setSelectedCourse(c)}
                  onEnroll={(c) => setRazorpayCourse(c)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              No courses published in {currentDomainMeta.label} yet
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Switch to All Programs to explore currently published engineering tracks, or enquire for upcoming batch dates.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  router.push('/courses/all');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#EE2C3C] hover:bg-[#d62433] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                View All Courses
              </button>
              <button
                type="button"
                onClick={() => {
                  setEnquiryInitialCourse(currentDomainMeta.label);
                  setIsEnquiryModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Enquire For Batch
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer
        content={siteContent.footer}
        onSelectStream={(s) => router.push(`/courses/${normalizeStream(s)}`)}
        onOpenEnrollModal={() => setIsEnquiryModalOpen(true)}
      />

      <CourseModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onEnroll={(title) => {
          setSelectedCourse(null);
          setEnquiryInitialCourse(title);
          setIsEnquiryModalOpen(true);
        }}
      />

      <RazorpayCheckoutModal
        isOpen={Boolean(razorpayCourse)}
        onClose={() => setRazorpayCourse(null)}
        course={razorpayCourse}
      />

      <EnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        initialCourseTitle={enquiryInitialCourse}
      />

      <FloatingEnquiryButton onClick={() => setIsEnquiryModalOpen(true)} />
    </div>
  );
}
