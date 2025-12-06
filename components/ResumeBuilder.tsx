
import React, { useState, useEffect, useMemo } from 'react';
import { ResumeData, ResumeTemplate, PageSize, PageOrientation } from '../types';
import { enhanceResumeText, parseResumeFromText } from '../services/geminiService';
import { 
  TrashIcon, PlusIcon, SparklesIcon, DocumentTextIcon, PrinterIcon, 
  ArrowUturnLeftIcon, ArrowUturnRightIcon, Cog6ToothIcon, ArrowPathIcon, 
  ArrowDownOnSquareIcon, XMarkIcon, MagnifyingGlassIcon, ChevronDownIcon, 
  UserCircleIcon, AcademicCapIcon, BriefcaseIcon, 
  StarIcon, TrophyIcon, UsersIcon, FlagIcon, RocketLaunchIcon, CameraIcon,
  CheckCircleIcon, ChartBarIcon, EyeIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';

// ----------------------------------------------------------------------------
// Reusable UI Components
// ----------------------------------------------------------------------------

interface AccordionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  isOpen: boolean;
  toggle: () => void;
  icon?: React.ReactNode;
  isComplete?: boolean;
}

const AccordionItem: React.FC<AccordionProps> = ({ title, subtitle, children, isOpen, toggle, icon, isComplete }) => (
  <div className={`group border transition-all duration-300 rounded-xl mb-4 overflow-hidden ${isOpen ? 'border-indigo-500 ring-1 ring-indigo-500/20 shadow-lg bg-white dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-300 shadow-sm'}`}>
    <button 
      onClick={toggle} 
      className={`w-full flex items-center justify-between p-5 transition-colors ${isOpen ? 'bg-indigo-50/40 dark:bg-slate-700/30' : 'bg-transparent'}`}
    >
      <div className="flex items-center gap-5">
        <div className={`p-3 rounded-xl transition-all duration-300 ${isOpen ? 'bg-indigo-600 text-white shadow-md scale-110' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
          {icon}
        </div>
        <div className="text-left">
           <h3 className={`font-bold text-lg tracking-tight ${isOpen ? 'text-indigo-900 dark:text-white' : 'text-slate-700 dark:text-slate-200'}`}>{title}</h3>
           {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{subtitle}</p>}
           {isComplete && !isOpen && (
             <span className="text-[10px] uppercase tracking-wider font-bold text-green-600 flex items-center gap-1 mt-1.5 animate-fade-in">
               <CheckCircleSolidIcon className="w-3.5 h-3.5"/> Completed
             </span>
           )}
        </div>
      </div>
      <div className="flex items-center gap-4">
         {isComplete && isOpen && <CheckCircleIcon className="w-6 h-6 text-green-500" />}
         <div className={`p-1.5 rounded-full transition-transform duration-300 ${isOpen ? 'bg-indigo-100 rotate-180' : 'bg-transparent'}`}>
            <ChevronDownIcon className={`w-5 h-5 ${isOpen ? 'text-indigo-600' : 'text-slate-400'}`} />
         </div>
      </div>
    </button>
    
    {isOpen && (
      <div className="border-t border-slate-100 dark:border-slate-700/50 animate-fade-in origin-top">
        <div className="p-6 md:p-8 bg-slate-50/50 dark:bg-slate-800/50">
          {children}
        </div>
      </div>
    )}
  </div>
);

const EmptyState: React.FC<{ text: string, action: () => void, icon?: React.ReactNode }> = ({ text, action, icon }) => (
  <div className="text-center py-12 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-800/30 hover:bg-white hover:border-indigo-400 transition-all cursor-pointer group" onClick={action}>
    <div className="mx-auto w-14 h-14 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 shadow-sm mb-4 transition-colors">
        {icon || <PlusIcon className="w-7 h-7" />}
    </div>
    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-5">{text}</p>
    <button className="text-xs font-bold text-indigo-600 uppercase tracking-wide px-6 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-500 rounded-lg shadow-sm group-hover:shadow-md group-hover:border-indigo-200 transition-all">
       Add Entry
    </button>
  </div>
);

// ----------------------------------------------------------------------------
// Templates
// ----------------------------------------------------------------------------

const ClassicTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <div className="space-y-6 text-slate-900 font-serif min-h-full leading-normal">
    <div className="border-b-2 border-slate-800 pb-5 text-center">
      <div className="flex justify-center items-center gap-6 mb-4">
        {resume.photo && <img src={resume.photo} alt="Profile" className="w-24 h-24 rounded-full object-cover border border-slate-200" />}
        <div>
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">{resume.fullName || "Your Name"}</h1>
          <p className="text-lg italic text-slate-600">{resume.occupation}</p>
        </div>
      </div>
      <div className="text-sm flex flex-wrap justify-center gap-x-4 gap-y-1 text-slate-700">
        {resume.email && <span>{resume.email}</span>}
        {resume.phone && <span>• {resume.phone}</span>}
        {resume.location && <span>• {resume.location}</span>}
        {resume.linkedin && <span>• {resume.linkedin}</span>}
      </div>
    </div>

    {resume.summary && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-3 pb-1">Professional Summary</h2>
        <p className="text-sm leading-relaxed text-justify">{resume.summary}</p>
      </section>
    )}

    {resume.experiences.length > 0 && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-4 pb-1">Work Experience</h2>
        <div className="space-y-5">
          {resume.experiences.map((exp) => (
            <div key={exp.id}>
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-base">{exp.role}</h3>
                <span className="text-sm italic">{exp.duration}</span>
              </div>
              <div className="text-sm font-semibold mb-1">{exp.company}{exp.location && `, ${exp.location}`}</div>
              <p className="text-sm whitespace-pre-line leading-relaxed text-slate-800">{exp.details}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {resume.leadershipRoles.length > 0 && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-4 pb-1">Leadership Roles</h2>
        <div className="space-y-4">
          {resume.leadershipRoles.map((role) => (
            <div key={role.id}>
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-base">{role.position}</h3>
                <span className="text-sm italic">{role.duration}</span>
              </div>
              <div className="text-sm font-semibold mb-1">{role.institution}</div>
              <p className="text-sm whitespace-pre-line leading-relaxed">{role.contributions}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {resume.education.length > 0 && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-3 pb-1">Education</h2>
        {resume.education.map(edu => (
          <div key={edu.id} className="mb-3">
            <div className="flex justify-between">
              <div className="font-bold text-sm">{edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}</div>
              <div className="text-sm italic">{edu.year}</div>
            </div>
            <div className="text-sm">{edu.school}</div>
            {edu.grade && <div className="text-xs text-slate-600">Grade: {edu.grade}</div>}
          </div>
        ))}
      </section>
    )}

    {(resume.skillsTeaching || resume.skillsTechnical || resume.skillsSoft || resume.skillsLeadership) && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-3 pb-1">Skills</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
           {resume.skillsTeaching && <div className="col-span-2"><strong className="mr-2">Teaching:</strong> {resume.skillsTeaching}</div>}
           {resume.skillsLeadership && <div className="col-span-2"><strong className="mr-2">Leadership:</strong> {resume.skillsLeadership}</div>}
           {resume.skillsTechnical && <div className="col-span-2"><strong className="mr-2">Technical:</strong> {resume.skillsTechnical}</div>}
           {resume.skillsSoft && <div className="col-span-2"><strong className="mr-2">Professional:</strong> {resume.skillsSoft}</div>}
        </div>
      </section>
    )}

    {(resume.certificationsList.length > 0 || resume.achievementsList.length > 0) && (
      <section>
        <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-3 pb-1">Achievements & Certifications</h2>
        <div className="space-y-2 text-sm">
          {resume.certificationsList.map(cert => (
              <div key={cert.id} className="flex justify-between">
                  <span><strong>{cert.title}</strong>, {cert.institution}</span>
                  <span className="italic">{cert.date}</span>
              </div>
          ))}
           {resume.achievementsList.map(ach => (
              <div key={ach.id} className="flex justify-between">
                  <span><strong>{ach.title}</strong>: {ach.description}</span>
                  <span className="italic">{ach.year}</span>
              </div>
          ))}
        </div>
      </section>
    )}
    
    {resume.referees.length > 0 && (
        <section>
             <h2 className="text-lg font-bold uppercase border-b border-slate-300 mb-3 pb-1">Referees</h2>
             <div className="grid grid-cols-2 gap-4">
                 {resume.referees.map(ref => (
                     <div key={ref.id} className="text-sm">
                         <div className="font-bold">{ref.name}</div>
                         <div className="italic text-slate-700">{ref.title}, {ref.organization}</div>
                         <div>{ref.phone}</div>
                         <div>{ref.email}</div>
                     </div>
                 ))}
             </div>
        </section>
    )}
  </div>
);

const ModernTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <div className="text-slate-800 min-h-full flex flex-col font-sans">
    <header className="flex justify-between items-start border-b-4 border-indigo-600 pb-8 mb-8">
      <div className="flex gap-6 items-center">
        {resume.photo && <img src={resume.photo} alt="Profile" className="w-32 h-32 rounded-xl object-cover shadow-lg border-2 border-white" />}
        <div>
          <h1 className="text-5xl font-extrabold text-indigo-900 leading-tight">
            {resume.fullName?.split(' ')[0]} <br />
            <span className="text-indigo-600">{resume.fullName?.split(' ').slice(1).join(' ') || "Doe"}</span>
          </h1>
          <p className="text-xl text-slate-500 mt-2 font-light tracking-wide">{resume.occupation || "Professional"}</p>
        </div>
      </div>
      <div className="text-right text-sm text-slate-600 space-y-1 pt-2">
        {resume.email && <div className="font-medium text-slate-900">{resume.email}</div>}
        {resume.phone && <div>{resume.phone}</div>}
        {resume.location && <div>{resume.location}</div>}
        {resume.linkedin && <div className="text-indigo-600">{resume.linkedin}</div>}
      </div>
    </header>

    <div className="flex gap-10 flex-1">
      {/* Main Column */}
      <div className="flex-1 space-y-10">
        {resume.summary && (
          <section>
            <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-3 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-indigo-500"></span> Career Profile
            </h3>
            <p className="text-slate-700 leading-relaxed text-base">{resume.summary}</p>
          </section>
        )}

        {resume.experiences.length > 0 && (
          <section>
            <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-5 flex items-center gap-2">
               <span className="w-8 h-0.5 bg-indigo-500"></span> Experience
            </h3>
            <div className="space-y-8">
              {resume.experiences.map((exp) => (
                <div key={exp.id} className="relative pl-6 border-l-2 border-indigo-100">
                  <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-4 ring-white"></div>
                  <h4 className="font-bold text-lg text-slate-900">{exp.role}</h4>
                  <div className="text-indigo-600 font-medium text-sm mb-3">{exp.company} <span className="text-slate-300 mx-2">|</span> {exp.duration}</div>
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{exp.details}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.leadershipRoles.length > 0 && (
            <section>
                <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-5 flex items-center gap-2">
                   <span className="w-8 h-0.5 bg-indigo-500"></span> Leadership
                </h3>
                <div className="space-y-6">
                {resume.leadershipRoles.map((role) => (
                    <div key={role.id} className="relative pl-6 border-l-2 border-indigo-100">
                    <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-indigo-300 ring-4 ring-white"></div>
                    <h4 className="font-bold text-lg text-slate-900">{role.position}</h4>
                    <div className="text-indigo-500 font-medium text-sm mb-2">{role.institution} <span className="text-slate-300 mx-1">|</span> {role.duration}</div>
                    <p className="text-sm text-slate-600 whitespace-pre-line">{role.contributions}</p>
                    </div>
                ))}
                </div>
            </section>
        )}
      </div>

      {/* Sidebar Column */}
      <div className="w-[32%] space-y-8 pt-2">
        <section className="bg-slate-50 p-6 rounded-2xl print:border print:border-slate-200">
            <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-4">Expertise</h3>
            <div className="flex flex-col gap-5">
                {resume.skillsTeaching && (<div><strong className="text-xs text-slate-900 block mb-1">Teaching</strong><p className="text-xs text-slate-600 leading-relaxed">{resume.skillsTeaching}</p></div>)}
                {resume.skillsTechnical && (<div><strong className="text-xs text-slate-900 block mb-1">Technical</strong><p className="text-xs text-slate-600 leading-relaxed">{resume.skillsTechnical}</p></div>)}
                {resume.skillsSoft && (<div><strong className="text-xs text-slate-900 block mb-1">Professional</strong><p className="text-xs text-slate-600 leading-relaxed">{resume.skillsSoft}</p></div>)}
            </div>
        </section>

        {resume.education.length > 0 && (
           <section>
             <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-4">Education</h3>
             <div className="space-y-4">
                {resume.education.map(edu => (
                  <div key={edu.id} className="pb-3 border-b border-slate-100 last:border-0">
                    <div className="font-bold text-sm text-slate-800">{edu.degree}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{edu.school}</div>
                    <div className="text-xs text-indigo-500 font-medium mt-1">{edu.year}</div>
                  </div>
                ))}
             </div>
           </section>
        )}

        {(resume.certificationsList.length > 0 || resume.achievementsList.length > 0) && (
          <section>
            <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-4">Credentials</h3>
            <div className="space-y-4">
                {resume.certificationsList.map(c => <div key={c.id} className="text-xs"><div className="font-semibold text-slate-800">{c.title}</div><div className="text-slate-500">{c.institution}, {c.date}</div></div>)}
                {resume.achievementsList.map(a => <div key={a.id} className="text-xs"><div className="font-semibold text-slate-800">{a.title}</div><div className="text-slate-500">{a.description}</div></div>)}
            </div>
          </section>
        )}

        {resume.referees.length > 0 && (
            <section>
                <h3 className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-4">Referees</h3>
                <div className="space-y-4">
                    {resume.referees.map(ref => (
                        <div key={ref.id} className="text-xs bg-white border border-slate-100 p-3 rounded-lg shadow-sm">
                            <div className="font-bold text-slate-900">{ref.name}</div>
                            <div className="text-slate-500 mb-1">{ref.organization}</div>
                            <div className="text-slate-400">{ref.phone}</div>
                        </div>
                    ))}
                </div>
            </section>
        )}
      </div>
    </div>
  </div>
);

const MinimalTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <div className="text-black min-h-full font-mono">
    <header className="mb-16">
      <div className="flex gap-8 items-end">
         {resume.photo && <img src={resume.photo} alt="Profile" className="w-24 h-24 grayscale object-cover" />}
         <div>
            <h1 className="text-4xl font-normal lowercase tracking-tight mb-2">{resume.fullName}</h1>
            <p className="text-sm text-gray-500 flex flex-wrap gap-6">
                <span>{resume.email}</span>
                <span>{resume.phone}</span>
                <span>{resume.location}</span>
                {resume.linkedin && <span>{resume.linkedin}</span>}
            </p>
         </div>
      </div>
    </header>

    {resume.summary && (
      <section className="mb-12">
        <p className="text-sm leading-8 text-gray-800 max-w-3xl">{resume.summary}</p>
      </section>
    )}

    {resume.experiences.length > 0 && (
      <section className="mb-12">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8 border-b border-gray-100 pb-2">Experience</h2>
        <div className="space-y-10">
          {resume.experiences.map((exp) => (
            <div key={exp.id} className="grid grid-cols-12 gap-4">
              <div className="col-span-3 text-xs text-gray-400 pt-1">{exp.duration}</div>
              <div className="col-span-9">
                <h3 className="font-medium text-sm mb-1">{exp.role}, {exp.company}</h3>
                <p className="text-sm text-gray-600 leading-relaxed font-light whitespace-pre-line">{exp.details}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    )}

    <div className="grid grid-cols-2 gap-16">
      <div className="space-y-10">
        <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Skills</h2>
            <div className="text-sm text-gray-600 space-y-4">
                {resume.skillsTeaching && <div><span className="text-xs text-gray-400 block mb-1">Teaching</span>{resume.skillsTeaching}</div>}
                {resume.skillsTechnical && <div><span className="text-xs text-gray-400 block mb-1">Technical</span>{resume.skillsTechnical}</div>}
            </div>
        </section>
        {resume.referees.length > 0 && (
             <section>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Referees</h2>
                {resume.referees.map(r => <div key={r.id} className="text-sm mb-3">{r.name} <br/><span className="text-gray-400">{r.organization}</span></div>)}
             </section>
        )}
      </div>
      <div className="space-y-10">
         {resume.education.length > 0 && (
             <section>
                 <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Education</h2>
                 {resume.education.map(e => <div key={e.id} className="text-sm mb-4">{e.degree}<br/><span className="text-gray-500">{e.school}</span> <span className="text-gray-400 text-xs ml-2">[{e.year}]</span></div>)}
             </section>
         )}
          {resume.achievementsList.length > 0 && (
             <section>
                 <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6 border-b border-gray-100 pb-2">Achievements</h2>
                 {resume.achievementsList.map(a => <div key={a.id} className="text-sm mb-3">{a.title} <span className="text-gray-400">({a.year})</span></div>)}
             </section>
         )}
      </div>
    </div>
  </div>
);

const BoldTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <div className="flex flex-col h-full font-sans text-slate-800 min-h-full bg-white">
    <header className="bg-slate-900 text-white p-10 flex gap-8 items-center">
      {resume.photo && <img src={resume.photo} alt="Profile" className="w-32 h-32 rounded-full border-4 border-slate-700 object-cover" />}
      <div className="flex-1">
        <h1 className="text-5xl font-bold uppercase tracking-wider mb-2">{resume.fullName}</h1>
        <p className="text-xl text-slate-300 mb-4 font-light tracking-wide">{resume.occupation}</p>
        <div className="flex flex-wrap gap-6 text-sm text-slate-400 font-medium">
            {resume.email && <span>{resume.email}</span>}
            {resume.phone && <span>{resume.phone}</span>}
            {resume.location && <span>{resume.location}</span>}
        </div>
      </div>
    </header>
    <div className="flex flex-1 flex-row">
      <aside className="w-[35%] bg-slate-100 p-10 space-y-10 border-r border-slate-200">
        <section>
            <h3 className="font-bold text-slate-900 uppercase border-b-2 border-slate-300 pb-2 mb-4 tracking-widest text-sm">Skills</h3>
            <div className="space-y-4 text-sm text-slate-700">
                {resume.skillsTeaching && <div><strong className="block text-slate-900 mb-1">Teaching</strong> {resume.skillsTeaching}</div>}
                {resume.skillsTechnical && <div><strong className="block text-slate-900 mb-1">Tech</strong> {resume.skillsTechnical}</div>}
                {resume.skillsSoft && <div><strong className="block text-slate-900 mb-1">Soft Skills</strong> {resume.skillsSoft}</div>}
            </div>
        </section>
        
        {resume.education.length > 0 && (
            <section>
                <h3 className="font-bold text-slate-900 uppercase border-b-2 border-slate-300 pb-2 mb-4 tracking-widest text-sm">Education</h3>
                <div className="space-y-6">
                    {resume.education.map(edu => (
                        <div key={edu.id}>
                            <div className="font-bold text-base text-slate-900">{edu.degree}</div>
                            <div className="text-sm text-slate-600 font-medium">{edu.school}</div>
                            <div className="text-xs text-slate-500 mt-1">{edu.year}</div>
                        </div>
                    ))}
                </div>
            </section>
        )}
        
        {resume.referees.length > 0 && (
             <section>
                 <h3 className="font-bold text-slate-900 uppercase border-b-2 border-slate-300 pb-2 mb-4 tracking-widest text-sm">References</h3>
                 <div className="space-y-4">
                     {resume.referees.map(ref => (
                         <div key={ref.id} className="text-sm">
                             <div className="font-bold text-slate-900">{ref.name}</div>
                             <div className="text-slate-500 text-xs">{ref.organization}</div>
                             <div className="text-slate-500 text-xs">{ref.phone}</div>
                         </div>
                     ))}
                 </div>
             </section>
        )}
      </aside>
      <main className="w-[65%] p-10 space-y-10">
         {resume.summary && (
            <section>
                <h3 className="font-bold text-slate-900 uppercase text-lg mb-4 flex items-center gap-3">
                    <span className="w-2 h-8 bg-slate-900"></span> Career Objective
                </h3>
                <p className="text-sm leading-7 text-slate-700">{resume.summary}</p>
            </section>
        )}
        {resume.experiences.length > 0 && (
            <section>
                <h3 className="font-bold text-slate-900 uppercase text-lg mb-6 flex items-center gap-3">
                     <span className="w-2 h-8 bg-slate-900"></span> Experience
                </h3>
                <div className="space-y-8">
                    {resume.experiences.map(exp => (
                        <div key={exp.id}>
                            <h4 className="font-bold text-lg text-slate-900">{exp.role}</h4>
                            <div className="text-slate-500 font-bold text-xs mb-3 uppercase tracking-wide">{exp.company} | {exp.duration}</div>
                            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{exp.details}</p>
                        </div>
                    ))}
                </div>
            </section>
        )}
        {resume.leadershipRoles.length > 0 && (
            <section>
                <h3 className="font-bold text-slate-900 uppercase text-lg mb-6 flex items-center gap-3">
                     <span className="w-2 h-8 bg-slate-900"></span> Leadership
                </h3>
                <div className="space-y-8">
                    {resume.leadershipRoles.map(role => (
                        <div key={role.id}>
                            <h4 className="font-bold text-lg text-slate-900">{role.position}</h4>
                            <div className="text-slate-500 font-bold text-xs mb-3 uppercase tracking-wide">{role.institution} | {role.duration}</div>
                            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{role.contributions}</p>
                        </div>
                    ))}
                </div>
            </section>
        )}
      </main>
    </div>
  </div>
);

const ExecutiveTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
    <div className="font-serif text-slate-800 min-h-full p-12 border-t-[16px] border-blue-900 bg-white">
        <header className="flex justify-between items-start mb-12 border-b-2 border-slate-100 pb-8">
            <div className="flex gap-8 items-center">
                 {resume.photo && <img src={resume.photo} alt="Profile" className="w-28 h-28 object-cover border border-slate-200 shadow-sm" />}
                <div>
                    <h1 className="text-4xl font-bold text-blue-900 mb-2">{resume.fullName}</h1>
                    <p className="text-xl italic text-slate-600 font-light">{resume.occupation}</p>
                </div>
            </div>
            <div className="text-right text-sm text-slate-600 space-y-1.5 font-sans pt-2">
                 <p className="font-bold text-slate-800">{resume.email}</p>
                 <p>{resume.phone}</p>
                 <p>{resume.location}</p>
                 <div className="text-blue-800 text-xs font-medium mt-2">
                    {resume.linkedin && <span>{resume.linkedin}</span>}
                 </div>
            </div>
        </header>

        {resume.summary && (
            <section className="mb-12">
                <p className="text-lg leading-relaxed border-l-4 border-blue-900 pl-6 italic text-slate-700">{resume.summary}</p>
            </section>
        )}
        
        <div className="grid grid-cols-1 gap-12">
            {resume.experiences.length > 0 && (
                <section>
                     <h2 className="text-sm font-bold text-blue-900 border-b border-slate-300 mb-8 pb-2 tracking-widest uppercase font-sans">Professional Experience</h2>
                     <div className="space-y-10">
                        {resume.experiences.map(exp => (
                            <div key={exp.id} className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                <div className="md:col-span-3 text-xs font-bold text-slate-400 uppercase pt-1 font-sans tracking-wide">{exp.duration}</div>
                                <div className="md:col-span-9">
                                    <h3 className="font-bold text-xl text-slate-900">{exp.role}</h3>
                                    <div className="text-blue-800 text-sm font-semibold mb-3 font-sans uppercase tracking-tight">{exp.company}, {exp.location}</div>
                                    <p className="text-sm leading-7 whitespace-pre-line text-slate-600 font-light">{exp.details}</p>
                                </div>
                            </div>
                        ))}
                     </div>
                </section>
            )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div>
                    {resume.education.length > 0 && (
                        <section className="mb-10">
                            <h2 className="text-sm font-bold text-blue-900 border-b border-slate-300 mb-6 pb-2 tracking-widest uppercase font-sans">Education</h2>
                            <div className="space-y-6">
                                {resume.education.map(edu => (
                                    <div key={edu.id}>
                                        <div className="font-bold text-lg text-slate-800">{edu.degree}</div>
                                        <div className="text-sm text-slate-600 italic">{edu.school}</div>
                                        <div className="text-xs text-slate-400 font-sans mt-1">{edu.year}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                    {(resume.certificationsList.length > 0) && (
                        <section>
                             <h2 className="text-sm font-bold text-blue-900 border-b border-slate-300 mb-6 pb-2 tracking-widest uppercase font-sans">Certifications</h2>
                             <div className="space-y-4 text-sm">
                                {resume.certificationsList.map(c => <div key={c.id}><strong>{c.title}</strong><div className="text-slate-500 italic">{c.institution}</div></div>)}
                             </div>
                        </section>
                    )}
                </div>

                <div>
                    {resume.leadershipRoles.length > 0 && (
                        <section className="mb-10">
                            <h2 className="text-sm font-bold text-blue-900 border-b border-slate-300 mb-6 pb-2 tracking-widest uppercase font-sans">Leadership</h2>
                            <div className="space-y-6">
                                {resume.leadershipRoles.map(role => (
                                    <div key={role.id}>
                                        <div className="font-bold text-lg text-slate-800">{role.position}</div>
                                        <div className="text-sm text-slate-600 italic">{role.institution}</div>
                                        <div className="text-xs text-slate-400 font-sans mt-1">{role.duration}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
             </div>
        </div>
    </div>
);

const ATSTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <div className="text-black font-sans leading-relaxed min-h-full">
    <div className="text-center mb-6">
      <h1 className="text-2xl font-bold uppercase mb-1">{resume.fullName}</h1>
      <p className="text-sm">
        {resume.location} | {resume.phone} | {resume.email}
        {resume.linkedin && ` | ${resume.linkedin}`}
      </p>
    </div>

    {resume.summary && (
      <section className="mb-4">
        <h2 className="text-sm font-bold uppercase border-b border-black mb-2">Professional Summary</h2>
        <p className="text-sm text-justify">{resume.summary}</p>
      </section>
    )}

    {resume.experiences.length > 0 && (
      <section className="mb-4">
        <h2 className="text-sm font-bold uppercase border-b border-black mb-3">Professional Experience</h2>
        <div className="space-y-3">
          {resume.experiences.map((exp) => (
            <div key={exp.id}>
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-sm">{exp.role}</h3>
                <span className="text-sm">{exp.duration}</span>
              </div>
              <div className="text-sm italic mb-1">{exp.company} - {exp.location}</div>
              <p className="text-sm whitespace-pre-line">{exp.details}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {resume.education.length > 0 && (
      <section className="mb-4">
        <h2 className="text-sm font-bold uppercase border-b border-black mb-2">Education</h2>
        <div className="space-y-2">
          {resume.education.map((edu) => (
            <div key={edu.id}>
              <div className="flex justify-between font-bold text-sm">
                <span>{edu.school}</span>
                <span>{edu.year}</span>
              </div>
              <div className="text-sm">{edu.degree}{edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}</div>
              {edu.achievements && <div className="text-sm text-gray-700 mt-1">- {edu.achievements}</div>}
            </div>
          ))}
        </div>
      </section>
    )}

    {(resume.skillsTeaching || resume.skillsTechnical || resume.skillsSoft) && (
      <section className="mb-4">
        <h2 className="text-sm font-bold uppercase border-b border-black mb-2">Skills</h2>
        <div className="text-sm space-y-1">
          {resume.skillsTechnical && <div><strong>Technical:</strong> {resume.skillsTechnical}</div>}
          {resume.skillsTeaching && <div><strong>Teaching:</strong> {resume.skillsTeaching}</div>}
          {resume.skillsSoft && <div><strong>Professional:</strong> {resume.skillsSoft}</div>}
        </div>
      </section>
    )}
  </div>
);

// ----------------------------------------------------------------------------
// Main Resume Builder Component
// ----------------------------------------------------------------------------

const initialResume: ResumeData = {
  fullName: "Jane Doe",
  email: "jane@example.com",
  phone: "+1 234 567 8900",
  location: "Nairobi, Kenya",
  nationality: "",
  dob: "",
  gender: "",
  linkedin: "",
  maritalStatus: "",
  occupation: "",
  awards: "",
  certifications: "",
  summary: "Experienced Project Manager seeking new opportunities in Tech.",
  skills: "Leadership, Agile, Scrum, React, TypeScript",
  skillsTeaching: "",
  skillsLeadership: "",
  skillsTechnical: "",
  skillsSoft: "",
  experiences: [],
  education: [],
  leadershipRoles: [],
  certificationsList: [],
  achievementsList: [],
  referees: [],
  careerProfile: {
      shortTermGoal: "",
      longTermGoal: "",
      desiredJobTitle: "",
      salaryExpectation: "",
      locationPreference: "",
      workType: "Hybrid",
      interviewStrengths: "",
      interviewWeaknesses: "",
      noticePeriod: "",
      pastChallenges: "",
      areasForCoaching: ""
  }
};

const ResumeBuilder: React.FC = () => {
  // History State
  const [historyState, setHistoryState] = useState<{
    past: ResumeData[];
    present: ResumeData;
    future: ResumeData[];
  }>({ past: [], present: initialResume, future: [] });

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('careerCopilot_resume');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistoryState({ past: [], present: { ...initialResume, ...parsed }, future: [] });
      } catch (e) { console.error(e); }
    }
  }, []);

  const resume = historyState.present;
  const canUndo = historyState.past.length > 0;
  const canRedo = historyState.future.length > 0;

  const setResume = (update: React.SetStateAction<ResumeData>) => {
    setHistoryState((prev) => {
      const newPresent = typeof update === 'function' ? (update as (prev: ResumeData) => ResumeData)(prev.present) : update;
      if (newPresent === prev.present) return prev;
      return { past: [...prev.past, prev.present], present: newPresent, future: [] };
    });
  };

  const undo = () => {
    setHistoryState(prev => {
      if (prev.past.length === 0) return prev;
      return { past: prev.past.slice(0, -1), present: prev.past[prev.past.length - 1], future: [prev.present, ...prev.future] };
    });
  };

  const redo = () => {
    setHistoryState(prev => {
      if (prev.future.length === 0) return prev;
      return { past: [...prev.past, prev.present], present: prev.future[0], future: prev.future.slice(1) };
    });
  };

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [loadingImport, setLoadingImport] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate>(ResumeTemplate.CLASSIC);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  
  // Page Settings
  const [pageSize, setPageSize] = useState<PageSize>(PageSize.A4);
  const [pageOrientation, setPageOrientation] = useState<PageOrientation>(PageOrientation.PORTRAIT);
  const [showPageSettings, setShowPageSettings] = useState(false);

  // Accordion State
  const [openSections, setOpenSections] = useState<{[key: string]: boolean}>({
      personal: true,
      summary: false,
      education: false,
      experience: false,
      leadership: false,
      skills: false,
      certs: false,
      achievements: false,
      referees: false,
      career: false
  });

  const toggleSection = (section: string) => {
      setOpenSections(prev => ({...prev, [section]: !prev[section]}));
  };

  // Field updates
  const updateField = (field: keyof ResumeData, value: any) => setResume(prev => ({ ...prev, [field]: value }));
  const updateProfile = (field: keyof import('../types').CareerProfile, value: string) => {
      setResume(prev => ({ ...prev, careerProfile: { ...prev.careerProfile!, [field]: value } }));
  };

  const handleEnhance = async (field: keyof ResumeData, context: string) => {
    if (!resume[field] || typeof resume[field] !== 'string') return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhanceResumeText(resume[field] as string, context);
      updateField(field, enhanced);
    } catch (e) { alert("Failed to enhance text."); } finally { setIsEnhancing(false); }
  };

  const handleImport = async () => {
    setLoadingImport(true);
    try {
      const parsed = await parseResumeFromText(importText);
      setResume(prev => ({ ...prev, ...parsed }));
      setShowImport(false);
    } catch (e) { alert("Failed to parse."); } finally { setLoadingImport(false); }
  };

  const handleSave = () => {
    localStorage.setItem('careerCopilot_resume', JSON.stringify(resume));
    const btn = document.getElementById('save-btn');
    if(btn) { btn.innerText = "Saved!"; setTimeout(() => btn.innerText = "", 2000); }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => updateField('photo', reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addItem = <T extends { id: string }>(listKey: keyof ResumeData, newItem: T) => {
      setResume(prev => ({ ...prev, [listKey]: [...(prev[listKey] as T[]), newItem] }));
  };
  const removeItem = (listKey: keyof ResumeData, id: string) => {
      setResume(prev => ({ ...prev, [listKey]: (prev[listKey] as any[]).filter(item => item.id !== id) }));
  };
  const updateItem = (listKey: keyof ResumeData, id: string, field: string, value: string) => {
      setResume(prev => ({ ...prev, [listKey]: (prev[listKey] as any[]).map(item => item.id === id ? { ...item, [field]: value } : item) }));
  };

  // Progress Calculation
  const progress = useMemo(() => {
    let score = 0;
    let total = 0;
    const checks = [
        { met: !!resume.fullName && !!resume.email, weight: 10 },
        { met: !!resume.summary && resume.summary.length > 20, weight: 15 },
        { met: resume.experiences.length > 0, weight: 20 },
        { met: resume.education.length > 0, weight: 15 },
        { met: !!resume.skillsTechnical || !!resume.skillsSoft || !!resume.skillsTeaching, weight: 10 },
        { met: resume.leadershipRoles.length > 0, weight: 10 },
        { met: resume.certificationsList.length > 0, weight: 5 },
        { met: resume.referees.length > 0, weight: 5 },
        { met: !!resume.photo, weight: 10 }
    ];
    checks.forEach(c => { total += c.weight; if (c.met) score += c.weight; });
    return Math.round((score / total) * 100);
  }, [resume]);

  const completion = {
      personal: !!resume.fullName && !!resume.email,
      summary: !!resume.summary && resume.summary.length > 20,
      experience: resume.experiences.length > 0,
      education: resume.education.length > 0,
      skills: !!resume.skillsTechnical || !!resume.skillsSoft || !!resume.skillsTeaching,
      leadership: resume.leadershipRoles.length > 0,
      certs: resume.certificationsList.length > 0,
      achievements: resume.achievementsList.length > 0,
      referees: resume.referees.length > 0,
      career: false
  };

  const previewDim = {
      width: pageSize === PageSize.A4 ? (pageOrientation === 'portrait' ? '210mm' : '297mm') : (pageOrientation === 'portrait' ? '215.9mm' : '279.4mm'),
      height: pageSize === PageSize.A4 ? (pageOrientation === 'portrait' ? '297mm' : '210mm') : (pageOrientation === 'portrait' ? '279.4mm' : '215.9mm')
  };

  return (
    <div className="h-full flex flex-col xl:flex-row gap-6 relative">
       <style>{`
        .input-group { @apply space-y-1.5 mb-5; }
        .input-label { @apply block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide ml-1; }
        /* High contrast input fields */
        .input-field { @apply w-full border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm bg-white dark:bg-slate-700/80 focus:bg-white dark:focus:bg-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all duration-200 shadow-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400; }
        .btn-secondary { @apply px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 transition shadow-sm; }
        .btn-primary { @apply px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-md shadow-indigo-200 dark:shadow-none transition active:scale-95; }
        .card { @apply p-6 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 relative hover:border-indigo-300 dark:hover:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md group; }
        .section-desc { @apply text-sm text-slate-500 mb-6 border-b border-slate-100 pb-4; }
        @media print {
          @page { margin: 0; size: ${pageSize} ${pageOrientation}; }
          body * { visibility: hidden; }
          #resume-preview-container, #resume-preview-container * { visibility: visible; }
          #resume-preview-container { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; display: block !important; background: white; }
          #resume-preview { padding: 15mm !important; margin: 0 !important; transform: none !important; width: 100% !important; min-height: 100% !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      {/* LEFT COLUMN: Editor */}
      <div className="flex-1 flex flex-col gap-5 overflow-y-auto pr-2 pb-20 print:hidden scrollbar-thin scroll-smooth">
        
        {/* Sticky Progress Bar */}
        <div className="sticky top-0 z-30 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md pb-4 pt-1 border-b border-slate-200 dark:border-slate-700 mb-2">
            <div className="flex justify-between items-center mb-1.5 px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                   <ChartBarIcon className="w-4 h-4" /> Resume Strength
                </span>
                <span className={`text-xs font-bold ${progress === 100 ? 'text-green-600' : 'text-indigo-600'}`}>{progress}%</span>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${progress === 100 ? 'bg-green-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`} 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
        
        {/* Toolbar */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-wrap gap-4 justify-between items-center">
             <div className="flex items-center gap-4">
              <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1 border border-slate-200 dark:border-slate-600">
                <button onClick={undo} disabled={!canUndo} className="p-2 hover:bg-white dark:hover:bg-slate-600 rounded-md disabled:opacity-30 transition-all text-slate-600 dark:text-slate-300"><ArrowUturnLeftIcon className="w-4 h-4" /></button>
                <button onClick={redo} disabled={!canRedo} className="p-2 hover:bg-white dark:hover:bg-slate-600 rounded-md disabled:opacity-30 transition-all text-slate-600 dark:text-slate-300"><ArrowUturnRightIcon className="w-4 h-4" /></button>
              </div>
              <span className="h-8 w-px bg-slate-200 dark:bg-slate-600 hidden sm:block"></span>
              <div className="relative">
                <select value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value as ResumeTemplate)} className="appearance-none pl-4 pr-10 py-2 bg-slate-50 dark:bg-slate-700 font-semibold text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg transition-colors border border-slate-200 dark:border-slate-600 outline-none">
                    {Object.values(ResumeTemplate).map(t => <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase().replace('_', ' ')} Template</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="relative group">
                <button onClick={() => setShowPageSettings(!showPageSettings)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-600"><Cog6ToothIcon className="w-5 h-5" /></button>
                {showPageSettings && (
                  <div className="absolute top-full right-0 mt-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 shadow-xl rounded-xl p-5 w-60 z-30 space-y-4 animate-fade-in">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Page Layout</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Size</label>
                        <select value={pageSize} onChange={(e) => setPageSize(e.target.value as PageSize)} className="w-full text-sm border border-slate-200 rounded-md p-2 bg-slate-50">
                          {Object.values(PageSize).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Orientation</label>
                        <select value={pageOrientation} onChange={(e) => setPageOrientation(e.target.value as PageOrientation)} className="w-full text-sm border border-slate-200 rounded-md p-2 bg-slate-50">
                          {Object.values(PageOrientation).map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button onClick={handleSave} className="p-2.5 hover:bg-indigo-50 text-indigo-600 rounded-lg transition relative group border border-transparent hover:border-indigo-100">
                <ArrowDownOnSquareIcon className="w-5 h-5" />
                <span id="save-btn" className="absolute top-full right-0 text-xs font-bold text-green-600 whitespace-nowrap pt-1 transition-opacity opacity-0 group-hover:opacity-100">Save</span>
              </button>

              <button onClick={() => setShowImport(true)} className="btn-secondary hidden md:block">Import Text</button>
              <button onClick={() => setShowPreviewModal(true)} className="btn-secondary xl:hidden"><EyeIcon className="w-5 h-5" /></button>
              <button onClick={() => window.print()} className="btn-primary hidden md:flex items-center gap-2"><PrinterIcon className="w-4 h-4" /> Print PDF</button>
            </div>
        </div>

        {/* --- FORM SECTIONS --- */}
        <div className="space-y-2">
          {/* 1. Profile */}
          <AccordionItem title="User Profile" subtitle="Personal details & contact info" icon={<UserCircleIcon className="w-5 h-5"/>} isOpen={openSections.personal} toggle={() => toggleSection('personal')} isComplete={completion.personal}>
              <div className="flex flex-col md:flex-row gap-8">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-32 h-32 rounded-full bg-white border-4 border-slate-100 shadow-sm flex items-center justify-center overflow-hidden relative group cursor-pointer hover:border-indigo-400 transition-colors">
                        {resume.photo ? <img src={resume.photo} alt="Profile" className="w-full h-full object-cover" /> : <CameraIcon className="w-10 h-10 text-slate-300 group-hover:text-indigo-400" />}
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><span className="text-white text-xs font-bold uppercase tracking-wider">Upload</span></div>
                    </div>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Profile Photo</span>
                  </div>
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <div className="col-span-1 md:col-span-2 input-group"><label className="input-label">Full Name</label><input type="text" value={resume.fullName} onChange={e => updateField('fullName', e.target.value)} className="input-field font-semibold text-lg" placeholder="e.g. Jane Doe" /></div>
                    <div className="input-group"><label className="input-label">Email Address</label><input type="email" value={resume.email} onChange={e => updateField('email', e.target.value)} className="input-field" placeholder="jane@example.com" /></div>
                    <div className="input-group"><label className="input-label">Phone Number</label><input type="text" value={resume.phone} onChange={e => updateField('phone', e.target.value)} className="input-field" placeholder="+250 788 000 000" /></div>
                    <div className="input-group"><label className="input-label">Location (City, Country)</label><input type="text" value={resume.location} onChange={e => updateField('location', e.target.value)} className="input-field" placeholder="Nairobi, Kenya" /></div>
                    <div className="input-group"><label className="input-label">Current Occupation</label><input type="text" value={resume.occupation} onChange={e => updateField('occupation', e.target.value)} className="input-field" placeholder="e.g. Software Engineer" /></div>
                    <div className="input-group"><label className="input-label">LinkedIn Profile URL</label><input type="text" value={resume.linkedin} onChange={e => updateField('linkedin', e.target.value)} className="input-field" placeholder="linkedin.com/in/jane" /></div>
                    
                    <div className="col-span-1 md:col-span-2 pt-6 border-t border-slate-200 mt-2 mb-4"><h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Additional Details</h4></div>
                    
                    <div className="input-group"><label className="input-label">Nationality</label><input type="text" value={resume.nationality} onChange={e => updateField('nationality', e.target.value)} className="input-field" placeholder="Ugandan" /></div>
                    <div className="input-group"><label className="input-label">Date of Birth</label><input type="text" value={resume.dob} onChange={e => updateField('dob', e.target.value)} className="input-field" placeholder="DD/MM/YYYY" /></div>
                    <div className="input-group"><label className="input-label">Gender</label><input type="text" value={resume.gender} onChange={e => updateField('gender', e.target.value)} className="input-field" placeholder="Optional" /></div>
                    <div className="input-group"><label className="input-label">Marital Status</label><input type="text" value={resume.maritalStatus} onChange={e => updateField('maritalStatus', e.target.value)} className="input-field" placeholder="Optional" /></div>
                  </div>
              </div>
          </AccordionItem>

          {/* 2. Summary */}
          <AccordionItem title="Professional Summary" subtitle="Career objective & bio" icon={<DocumentTextIcon className="w-5 h-5"/>} isOpen={openSections.summary} toggle={() => toggleSection('summary')} isComplete={completion.summary}>
              <p className="section-desc">Write a concise summary of your career highlights, skills, and what you bring to the table.</p>
              <div className="relative group">
                  <textarea 
                    value={resume.summary} 
                    onChange={e => updateField('summary', e.target.value)} 
                    className="input-field min-h-[160px] resize-y leading-relaxed text-base"
                    placeholder="e.g. Dedicated Project Manager with 5+ years of experience in leading cross-functional teams..."
                  />
                  <button 
                    onClick={() => handleEnhance('summary', 'career summary')}
                    disabled={isEnhancing}
                    className={`absolute bottom-3 right-3 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 border shadow-sm ${isEnhancing ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50 hover:border-indigo-200'}`}
                  >
                    {isEnhancing ? (
                      <><ArrowPathIcon className="w-4 h-4 animate-spin" /> Enhancing...</>
                    ) : (
                      <><SparklesIcon className="w-4 h-4" /> Enhance with AI</>
                    )}
                  </button>
                </div>
          </AccordionItem>

          {/* 3. Experience */}
          <AccordionItem title="Work Experience" subtitle="Job history & roles" icon={<BriefcaseIcon className="w-5 h-5"/>} isOpen={openSections.experience} toggle={() => toggleSection('experience')} isComplete={completion.experience}>
              <p className="section-desc">List your relevant work experience, starting with the most recent.</p>
              {resume.experiences.length === 0 && <EmptyState text="No work experience added yet" action={() => addItem('experiences', { id: Date.now().toString(), role: "", company: "", duration: "", details: "", location: "" })} />}
              <div className="space-y-6">
                {resume.experiences.map((exp) => (
                  <div key={exp.id} className="card">
                    <button onClick={() => removeItem('experiences', exp.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                      <div className="input-group col-span-1 md:col-span-2"><label className="input-label">Job Title</label><input value={exp.role} onChange={e => updateItem('experiences', exp.id, 'role', e.target.value)} className="input-field font-semibold" placeholder="e.g. Senior Product Manager" /></div>
                      <div className="input-group"><label className="input-label">Employer / Company</label><input value={exp.company} onChange={e => updateItem('experiences', exp.id, 'company', e.target.value)} className="input-field" placeholder="Company Name" /></div>
                      <div className="input-group"><label className="input-label">Location</label><input value={exp.location} onChange={e => updateItem('experiences', exp.id, 'location', e.target.value)} className="input-field" placeholder="City, Country" /></div>
                      <div className="input-group"><label className="input-label">Start & End Date</label><input value={exp.duration} onChange={e => updateItem('experiences', exp.id, 'duration', e.target.value)} className="input-field" placeholder="Jan 2020 - Present" /></div>
                    </div>
                    <div className="input-group mb-0">
                      <label className="input-label">Key Responsibilities & Achievements</label>
                      <textarea value={exp.details} onChange={e => updateItem('experiences', exp.id, 'details', e.target.value)} className="input-field min-h-[120px]" placeholder="• Led a team of 5 developers...&#10;• Increased revenue by 20%..." />
                    </div>
                  </div>
                ))}
                {resume.experiences.length > 0 && (
                  <button onClick={() => addItem('experiences', { id: Date.now().toString(), role: "", company: "", duration: "", details: "", location: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                      <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Another Position
                  </button>
                )}
              </div>
          </AccordionItem>

          {/* 4. Education */}
          <AccordionItem title="Education History" subtitle="Degrees & qualifications" icon={<AcademicCapIcon className="w-5 h-5"/>} isOpen={openSections.education} toggle={() => toggleSection('education')} isComplete={completion.education}>
              <p className="section-desc">Add details about your educational background.</p>
              {resume.education.length === 0 && <EmptyState text="No education added" action={() => addItem('education', { id: Date.now().toString(), degree: "", school: "", year: "", fieldOfStudy: "", grade: "", achievements: "" })} />}
              <div className="space-y-6">
                  {resume.education.map((edu) => (
                      <div key={edu.id} className="card">
                          <button onClick={() => removeItem('education', edu.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="input-group col-span-1 md:col-span-2"><label className="input-label">Institution / School</label><input value={edu.school} onChange={e => updateItem('education', edu.id, 'school', e.target.value)} className="input-field font-semibold" placeholder="University Name" /></div>
                              <div className="input-group"><label className="input-label">Qualification / Degree</label><input value={edu.degree} onChange={e => updateItem('education', edu.id, 'degree', e.target.value)} className="input-field" placeholder="BSc. Computer Science" /></div>
                              <div className="input-group"><label className="input-label">Field of Study</label><input value={edu.fieldOfStudy} onChange={e => updateItem('education', edu.id, 'fieldOfStudy', e.target.value)} className="input-field" placeholder="Major" /></div>
                              <div className="input-group"><label className="input-label">Graduation Year</label><input value={edu.year} onChange={e => updateItem('education', edu.id, 'year', e.target.value)} className="input-field" placeholder="2018" /></div>
                          </div>
                      </div>
                  ))}
                  {resume.education.length > 0 && (
                      <button onClick={() => addItem('education', { id: Date.now().toString(), degree: "", school: "", year: "", fieldOfStudy: "", grade: "", achievements: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                          <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Education
                      </button>
                  )}
              </div>
          </AccordionItem>

          {/* 5. Leadership */}
          <AccordionItem title="Leadership Roles" subtitle="Administrative & voluteer positions" icon={<FlagIcon className="w-5 h-5"/>} isOpen={openSections.leadership} toggle={() => toggleSection('leadership')} isComplete={completion.leadership}>
              {resume.leadershipRoles.length === 0 && <EmptyState text="Add leadership positions held" action={() => addItem('leadershipRoles', { id: Date.now().toString(), position: "", institution: "", duration: "", contributions: "" })} />}
              <div className="space-y-6">
                  {resume.leadershipRoles.map((role) => (
                      <div key={role.id} className="card">
                          <button onClick={() => removeItem('leadershipRoles', role.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                              <div className="input-group col-span-1 md:col-span-2"><label className="input-label">Position Title</label><input value={role.position} onChange={e => updateItem('leadershipRoles', role.id, 'position', e.target.value)} className="input-field font-semibold" /></div>
                              <div className="input-group"><label className="input-label">Organization</label><input value={role.institution} onChange={e => updateItem('leadershipRoles', role.id, 'institution', e.target.value)} className="input-field" /></div>
                              <div className="input-group"><label className="input-label">Duration</label><input value={role.duration} onChange={e => updateItem('leadershipRoles', role.id, 'duration', e.target.value)} className="input-field" /></div>
                          </div>
                          <div className="input-group mb-0">
                              <label className="input-label">Key Contributions</label>
                              <textarea value={role.contributions} onChange={e => updateItem('leadershipRoles', role.id, 'contributions', e.target.value)} className="input-field min-h-[80px]" />
                          </div>
                      </div>
                  ))}
                  {resume.leadershipRoles.length > 0 && (
                      <button onClick={() => addItem('leadershipRoles', { id: Date.now().toString(), position: "", institution: "", duration: "", contributions: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                          <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Role
                      </button>
                  )}
              </div>
          </AccordionItem>

          {/* 6. Skills */}
          <AccordionItem title="Skills & Competencies" subtitle="Teaching, technical & soft skills" icon={<StarIcon className="w-5 h-5"/>} isOpen={openSections.skills} toggle={() => toggleSection('skills')} isComplete={completion.skills}>
              <p className="section-desc">Categorize your skills to help employers understand your expertise.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="input-group">
                      <label className="input-label">Teaching & Education Skills</label>
                      <textarea value={resume.skillsTeaching} onChange={e => updateField('skillsTeaching', e.target.value)} className="input-field min-h-[100px]" placeholder="e.g. Curriculum Design, Classroom Management, Student Assessment" />
                  </div>
                  <div className="input-group">
                      <label className="input-label">Leadership & Admin Skills</label>
                      <textarea value={resume.skillsLeadership} onChange={e => updateField('skillsLeadership', e.target.value)} className="input-field min-h-[100px]" placeholder="e.g. Team Building, Strategic Planning, Conflict Resolution" />
                  </div>
                  <div className="input-group">
                      <label className="input-label">Technical / ICT Skills</label>
                      <textarea value={resume.skillsTechnical} onChange={e => updateField('skillsTechnical', e.target.value)} className="input-field min-h-[100px]" placeholder="e.g. Microsoft Office, Google Workspace, Python, React" />
                  </div>
                  <div className="input-group">
                      <label className="input-label">Soft / Communication Skills</label>
                      <textarea value={resume.skillsSoft} onChange={e => updateField('skillsSoft', e.target.value)} className="input-field min-h-[100px]" placeholder="e.g. Public Speaking, Empathy, Adaptability" />
                  </div>
              </div>
          </AccordionItem>

          {/* 7. Certifications */}
          <AccordionItem title="Certifications" subtitle="Courses & professional development" icon={<TrophyIcon className="w-5 h-5"/>} isOpen={openSections.certs} toggle={() => toggleSection('certs')} isComplete={completion.certs}>
              {resume.certificationsList.length === 0 && <EmptyState text="Add your certifications" action={() => addItem('certificationsList', { id: Date.now().toString(), title: "", institution: "", date: "", description: "" })} />}
              <div className="space-y-4">
                  {resume.certificationsList.map((cert) => (
                      <div key={cert.id} className="card">
                          <button onClick={() => removeItem('certificationsList', cert.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="input-group col-span-1 md:col-span-2"><label className="input-label">Certificate Name</label><input value={cert.title} onChange={e => updateItem('certificationsList', cert.id, 'title', e.target.value)} className="input-field font-semibold" /></div>
                              <div className="input-group"><label className="input-label">Issuing Organization</label><input value={cert.institution} onChange={e => updateItem('certificationsList', cert.id, 'institution', e.target.value)} className="input-field" /></div>
                              <div className="input-group"><label className="input-label">Date Issued</label><input value={cert.date} onChange={e => updateItem('certificationsList', cert.id, 'date', e.target.value)} className="input-field" /></div>
                          </div>
                      </div>
                  ))}
                  {resume.certificationsList.length > 0 && (
                      <button onClick={() => addItem('certificationsList', { id: Date.now().toString(), title: "", institution: "", date: "", description: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                          <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Certification
                      </button>
                  )}
              </div>
          </AccordionItem>

          {/* 8. Achievements */}
          <AccordionItem title="Achievements" subtitle="Awards & key milestones" icon={<StarIcon className="w-5 h-5"/>} isOpen={openSections.achievements} toggle={() => toggleSection('achievements')} isComplete={completion.achievements}>
              {resume.achievementsList.length === 0 && <EmptyState text="Add key achievements" action={() => addItem('achievementsList', { id: Date.now().toString(), title: "", year: "", description: "" })} />}
              <div className="space-y-4">
                  {resume.achievementsList.map((ach) => (
                      <div key={ach.id} className="card">
                          <button onClick={() => removeItem('achievementsList', ach.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                              <div className="input-group"><label className="input-label">Achievement Title</label><input value={ach.title} onChange={e => updateItem('achievementsList', ach.id, 'title', e.target.value)} className="input-field font-semibold" /></div>
                              <div className="input-group"><label className="input-label">Year</label><input value={ach.year} onChange={e => updateItem('achievementsList', ach.id, 'year', e.target.value)} className="input-field" /></div>
                          </div>
                          <div className="input-group mb-0"><label className="input-label">Description / Impact</label><textarea value={ach.description} onChange={e => updateItem('achievementsList', ach.id, 'description', e.target.value)} className="input-field min-h-[80px]" /></div>
                      </div>
                  ))}
                  {resume.achievementsList.length > 0 && (
                      <button onClick={() => addItem('achievementsList', { id: Date.now().toString(), title: "", year: "", description: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                          <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Achievement
                      </button>
                  )}
              </div>
          </AccordionItem>

          {/* 9. Referees */}
          <AccordionItem title="Referees" subtitle="Professional references" icon={<UsersIcon className="w-5 h-5"/>} isOpen={openSections.referees} toggle={() => toggleSection('referees')} isComplete={completion.referees}>
              {resume.referees.length === 0 && <EmptyState text="Add references" action={() => addItem('referees', { id: Date.now().toString(), name: "", title: "", organization: "", phone: "", email: "" })} />}
              <div className="space-y-4">
                  {resume.referees.map((ref) => (
                      <div key={ref.id} className="card">
                          <button onClick={() => removeItem('referees', ref.id)} className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"><TrashIcon className="w-5 h-5" /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="input-group"><label className="input-label">Referee Name</label><input value={ref.name} onChange={e => updateItem('referees', ref.id, 'name', e.target.value)} className="input-field font-semibold" /></div>
                              <div className="input-group"><label className="input-label">Job Title</label><input value={ref.title} onChange={e => updateItem('referees', ref.id, 'title', e.target.value)} className="input-field" /></div>
                              <div className="input-group"><label className="input-label">Organization</label><input value={ref.organization} onChange={e => updateItem('referees', ref.id, 'organization', e.target.value)} className="input-field" /></div>
                              <div className="input-group"><label className="input-label">Phone Number</label><input value={ref.phone} onChange={e => updateItem('referees', ref.id, 'phone', e.target.value)} className="input-field" /></div>
                          </div>
                      </div>
                  ))}
                  {resume.referees.length > 0 && (
                      <button onClick={() => addItem('referees', { id: Date.now().toString(), name: "", title: "", organization: "", phone: "", email: "" })} className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-indigo-50/30 font-medium transition text-sm flex justify-center items-center gap-2 group">
                          <PlusIcon className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add Referee
                      </button>
                  )}
              </div>
          </AccordionItem>

          {/* 10. Career Planning */}
          <AccordionItem title="Career Strategy" subtitle="Private goals & coaching prefs" icon={<RocketLaunchIcon className="w-5 h-5"/>} isOpen={openSections.career} toggle={() => toggleSection('career')}>
              <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl mb-6 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
                  <div className="p-1.5 bg-indigo-100 rounded-full text-indigo-600"><RocketLaunchIcon className="w-4 h-4" /></div>
                  <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed mt-0.5">
                    <strong>Private Career Coach Data:</strong> This section powers your AI Career Strategy and Interview Practice. It helps us tailor advice to your goals. This data will <strong>not</strong> appear on your printed resume.
                  </p>
              </div>
              <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="input-group"><label className="input-label">Short-Term Career Goal</label><input className="input-field" value={resume.careerProfile?.shortTermGoal || ''} onChange={e => updateProfile('shortTermGoal', e.target.value)} placeholder="e.g. Senior Promotion in 6 months" /></div>
                      <div className="input-group"><label className="input-label">Long-Term Vision</label><input className="input-field" value={resume.careerProfile?.longTermGoal || ''} onChange={e => updateProfile('longTermGoal', e.target.value)} placeholder="e.g. Become an Industry Expert" /></div>
                      <div className="input-group"><label className="input-label">Target Job Title</label><input className="input-field" value={resume.careerProfile?.desiredJobTitle || ''} onChange={e => updateProfile('desiredJobTitle', e.target.value)} /></div>
                      <div className="input-group"><label className="input-label">Salary Expectation</label><input className="input-field" value={resume.careerProfile?.salaryExpectation || ''} onChange={e => updateProfile('salaryExpectation', e.target.value)} /></div>
                      <div className="input-group"><label className="input-label">Notice Period</label><input className="input-field" value={resume.careerProfile?.noticePeriod || ''} onChange={e => updateProfile('noticePeriod', e.target.value)} /></div>
                      <div className="input-group"><label className="input-label">Preferred Work Type</label>
                        <select className="input-field" value={resume.careerProfile?.workType || ''} onChange={e => updateProfile('workType', e.target.value)}>
                            <option value="Hybrid">Hybrid</option>
                            <option value="Remote">Remote</option>
                            <option value="Onsite">Onsite</option>
                        </select>
                      </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Interview Strengths</label>
                    <textarea className="input-field min-h-[80px]" placeholder="What do you do well in interviews?" value={resume.careerProfile?.interviewStrengths || ''} onChange={e => updateProfile('interviewStrengths', e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Areas for Coaching / Weaknesses</label>
                    <textarea className="input-field min-h-[80px]" placeholder="What do you struggle with?" value={resume.careerProfile?.areasForCoaching || ''} onChange={e => updateProfile('areasForCoaching', e.target.value)} />
                  </div>
              </div>
          </AccordionItem>
        </div>

      </div>

      {/* RIGHT COLUMN: Desktop Live Preview */}
      <div className="hidden xl:flex flex-1 bg-slate-200 dark:bg-slate-900 overflow-y-auto p-12 justify-center items-start print:block print:p-0 print:bg-white print:overflow-visible relative" id="resume-preview-container">
         <div 
            id="resume-preview" 
            style={previewDim}
            className="bg-white shadow-2xl transition-all duration-300 mx-auto origin-top print:shadow-none p-[15mm] text-slate-900"
          >
            {selectedTemplate === ResumeTemplate.CLASSIC && <ClassicTemplate resume={resume} />}
            {selectedTemplate === ResumeTemplate.MODERN && <ModernTemplate resume={resume} />}
            {selectedTemplate === ResumeTemplate.MINIMAL && <MinimalTemplate resume={resume} />}
            {selectedTemplate === ResumeTemplate.BOLD && <BoldTemplate resume={resume} />}
            {selectedTemplate === ResumeTemplate.EXECUTIVE && <ExecutiveTemplate resume={resume} />}
            {selectedTemplate === ResumeTemplate.ATS_FRIENDLY && <ATSTemplate resume={resume} />}
         </div>
      </div>

      {/* MODALS */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-sm flex flex-col animate-fade-in" onClick={() => setShowPreviewModal(false)}>
          <div className="p-4 flex justify-between items-center text-white border-b border-slate-700 bg-slate-800">
             <h3 className="font-bold flex items-center gap-2"><MagnifyingGlassIcon className="w-5 h-5"/> Print Preview</h3>
             <div className="flex items-center gap-4">
                 <button onClick={() => window.print()} className="px-4 py-1.5 bg-indigo-600 rounded-lg text-sm font-semibold hover:bg-indigo-500 transition">Print PDF</button>
                 <button onClick={() => setShowPreviewModal(false)}><XMarkIcon className="w-8 h-8 text-slate-400 hover:text-white" /></button>
             </div>
          </div>
          <div className="flex-1 overflow-auto p-8 flex justify-center items-start bg-slate-900">
             <div className="bg-white shadow-2xl origin-top transition-transform duration-300 scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.85]" style={previewDim} onClick={e => e.stopPropagation()}>
                {selectedTemplate === ResumeTemplate.CLASSIC && <ClassicTemplate resume={resume} />}
                {selectedTemplate === ResumeTemplate.MODERN && <ModernTemplate resume={resume} />}
                {selectedTemplate === ResumeTemplate.MINIMAL && <MinimalTemplate resume={resume} />}
                {selectedTemplate === ResumeTemplate.BOLD && <BoldTemplate resume={resume} />}
                {selectedTemplate === ResumeTemplate.EXECUTIVE && <ExecutiveTemplate resume={resume} />}
                {selectedTemplate === ResumeTemplate.ATS_FRIENDLY && <ATSTemplate resume={resume} />}
             </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImport && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 w-full max-w-lg shadow-2xl transform transition-all border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold dark:text-white flex items-center gap-2"><ArrowDownOnSquareIcon className="w-6 h-6 text-indigo-500" /> Import Resume</h3>
                <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-600"><XMarkIcon className="w-6 h-6" /></button>
              </div>
              <p className="text-slate-500 mb-4 text-sm bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600">
                Paste the text content of your existing resume below. Our AI will analyze and auto-fill the builder for you.
              </p>
              <textarea 
                className="w-full h-64 border dark:border-slate-600 p-4 rounded-xl mb-6 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-slate-900 dark:text-white resize-none font-mono"
                placeholder="Paste raw text here..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowImport(false)} className="px-5 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition font-medium">Cancel</button>
                <button 
                  onClick={handleImport} 
                  disabled={loadingImport || !importText.trim()}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg disabled:opacity-50 hover:bg-indigo-700 transition font-medium flex items-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  {loadingImport ? <><ArrowPathIcon className="w-5 h-5 animate-spin" /> Analyzing...</> : "Auto-Fill"}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default ResumeBuilder;
