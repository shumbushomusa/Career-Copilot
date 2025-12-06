import React, { useState } from 'react';
import { AppView } from './types';
import ResumeBuilder from './components/ResumeBuilder';
import InterviewCoach from './components/InterviewCoach';
import StrategyCenter from './components/StrategyCenter';
import ImageStudio from './components/ImageStudio';
import CareerChat from './components/CareerChat';
import { 
  BriefcaseIcon, 
  DocumentTextIcon, 
  MicrophoneIcon, 
  LightBulbIcon, 
  CameraIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const NavItem = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => (
    <button 
      onClick={() => setCurrentView(view)}
      className={`flex items-center gap-3 px-4 py-3 w-full rounded-xl transition ${
        currentView === view ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon className="w-6 h-6" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <BriefcaseIcon className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Career Copilot</h1>
        </div>

        <nav className="space-y-2 flex-1">
          <NavItem view={AppView.DASHBOARD} icon={BriefcaseIcon} label="Dashboard" />
          <NavItem view={AppView.RESUME} icon={DocumentTextIcon} label="Resume Builder" />
          <NavItem view={AppView.INTERVIEW} icon={MicrophoneIcon} label="Interview Coach" />
          <NavItem view={AppView.STRATEGY} icon={LightBulbIcon} label="Career Strategy" />
          <NavItem view={AppView.IMAGE_STUDIO} icon={CameraIcon} label="Headshot Studio" />
          <NavItem view={AppView.CHAT} icon={ChatBubbleLeftRightIcon} label="Career Chat" />
        </nav>

        <div className="text-xs text-slate-400 mt-6 text-center">
          Powered by Gemini 2.5 & 3.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b p-4 flex items-center justify-between">
          <span className="font-bold text-lg">Career Copilot</span>
          <select 
            value={currentView} 
            onChange={(e) => setCurrentView(e.target.value as AppView)}
            className="border rounded-lg p-2 text-sm"
          >
            {Object.values(AppView).map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          {currentView === AppView.DASHBOARD && (
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Welcome back, User</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div onClick={() => setCurrentView(AppView.RESUME)} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer group">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition">
                    <DocumentTextIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Update Resume</h3>
                  <p className="text-slate-500 text-sm">Enhance your CV with AI parsing and rewriting.</p>
                </div>
                <div onClick={() => setCurrentView(AppView.INTERVIEW)} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer group">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition">
                    <MicrophoneIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Practice Interview</h3>
                  <p className="text-slate-500 text-sm">Real-time voice coaching for your next big role.</p>
                </div>
                <div onClick={() => setCurrentView(AppView.STRATEGY)} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer group">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition">
                    <LightBulbIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Plan Strategy</h3>
                  <p className="text-slate-500 text-sm">Deep thinking mode to map your career path.</p>
                </div>
                 <div onClick={() => setCurrentView(AppView.IMAGE_STUDIO)} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer group">
                  <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition">
                    <CameraIcon className="w-6 h-6 text-pink-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Headshot Studio</h3>
                  <p className="text-slate-500 text-sm">Generate professional photos.</p>
                </div>
              </div>
            </div>
          )}
          {currentView === AppView.RESUME && <ResumeBuilder />}
          {currentView === AppView.INTERVIEW && <InterviewCoach />}
          {currentView === AppView.STRATEGY && <StrategyCenter />}
          {currentView === AppView.IMAGE_STUDIO && <ImageStudio />}
          {currentView === AppView.CHAT && <CareerChat />}
        </div>
      </main>
    </div>
  );
};

export default App;
