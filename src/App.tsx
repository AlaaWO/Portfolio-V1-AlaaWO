/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AboutSection } from './components/AboutSection';
import { ContactFooter } from './components/ContactFooter';
import { HeroSection } from './components/HeroSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SkillsProjectsSection } from './components/SkillsProjectsSection';
import { TopNav } from './components/TopNav';

export default function App() {
  return (
    <div className="min-h-screen w-full bg-black text-[var(--color-text-primary)]">
      <ScrollProgressBar />
      <TopNav />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsProjectsSection />
      </main>
      <ContactFooter />
    </div>
  );
}
