import { useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AchievementsSection } from './components/AchievementsSection';
import { AskPreetiChat } from './components/AskPreetiChat';
import { ContactSection } from './components/ContactSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { NeuralBackground } from './components/NeuralBackground';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { SkillsSection } from './components/SkillsSection';
import { TimelineSection } from './components/TimelineSection';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#020813] text-[#F1F5F9]">
      <NeuralBackground />

      <div className="relative z-10">
        <Navbar onOpenResume={() => setResumeOpen(true)} />

        <main>
          <HeroSection onOpenResume={() => setResumeOpen(true)} />
          <AboutSection />
          <ProjectsSection />
          <SkillsSection />
          <AchievementsSection />
          <TimelineSection />
          <ContactSection />
        </main>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <AskPreetiChat />
    </div>
  );
}
