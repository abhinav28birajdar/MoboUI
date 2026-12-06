import type { Metadata } from 'next';
import { LandingExperience } from '@/components/home/LandingExperience';
import { screens } from '@/data/screens';
import { templates } from '@/data/templates';

export const metadata: Metadata = {
  title: 'MOBOUI — Thoughtful mobile interfaces, ready to make yours',
  description:
    'Explore interactive Flutter, React Native, and Expo component patterns, mobile screens, starter apps, and a live development playground.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'MOBOUI — Small screens. Big possibilities.',
    description:
      'Components, screen patterns, and an editable playground for your next mobile idea.',
  },
};

export default function Home() {
  return <LandingExperience screenCount={screens.length} templateCount={templates.length} />;
}
