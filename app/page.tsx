import React from 'react';
import { Navbar } from '@/src/components/ui/Navbar';
import { Footer } from '@/src/components/ui/Footer';
import { LandingShowcase } from '@/src/components/landing/LandingShowcase';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F3]">
      <Navbar />
      <main className="flex-1">
        <LandingShowcase />
      </main>
      <Footer />
    </div>
  );
}
