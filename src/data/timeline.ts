// About page timeline, newest first. Add a new entry at the top of the list.
// Photos live in src/assets/about/ (Astro resizes them); videos in public/media/about/.
import type { ImageMetadata } from 'astro';
import award from '../assets/about/appex-award.jpg';
import standee from '../assets/about/appex-standee.jpg';
import expo from '../assets/about/appex-expo.jpg';
import officePoster from '../assets/about/appex-office-poster.jpg';

export interface TimelinePhoto { src: ImageMetadata; alt: string; caption?: string }
export interface TimelineEntry {
  id: string;
  kind: 'work' | 'study';
  period: string;           // shown as written
  current?: boolean;
  title: string;
  org: string;
  place: string;
  body?: string[];          // paragraphs
  video?: { src: string; poster: ImageMetadata; alt: string };
  photos?: TimelinePhoto[];
}

export const timeline: TimelineEntry[] = [
  {
    id: 'appex',
    kind: 'work',
    period: 'June 2, 2025 – present',
    current: true,
    title: 'Technical Lead (Acting Department Head, Digital Transformation)',
    org: 'Appex Innovations Pvt Ltd.',
    place: 'Wadala, Mumbai, India',
    body: [
      'I lead the technical teams of mobile development, web development and infrastructure teams while working as Software technical architect.',
    ],
    video: { src: '/media/about/appex-office.mp4', poster: officePoster, alt: 'The Appex Innovation logo on the office reception wall' },
    photos: [
      { src: award, alt: 'Ponneeswaran receiving an award plaque in front of an Appex Innovation backdrop', caption: 'Receiving an award at Appex' },
      { src: expo, alt: 'Ponneeswaran explaining the MyHealth Care-Seva app to visitors at an expo booth', caption: 'At the Care-Seva expo booth' },
      { src: standee, alt: 'Ponneeswaran inside the MyHealth Care-Seva event standee', caption: 'MyHealth Care-Seva standee' },
    ],
  },
  {
    id: 'simplain',
    kind: 'work',
    period: 'Jul 2022 – Feb 2025',
    title: 'Senior Lead Engineer',
    org: 'Simplain Software Solutions',
    place: 'Coimbatore, India',
    body: [
      'Worked directly with clients and the business, and led a team of three delivering bug-free enhancements. Also ran DevOps and server support so deployments went smoothly.',
    ],
  },
  {
    id: 'brillio',
    kind: 'work',
    period: 'Oct 2018 – Aug 2020',
    title: 'Lead Engineer',
    org: 'Brillio',
    place: 'Bengaluru, India',
  },
  {
    id: 'move',
    kind: 'work',
    period: 'May 2017 – Sep 2018',
    title: 'Software Development Engineer in Test',
    org: 'Move Inc.',
    place: 'Santa Clara, California',
  },
  {
    id: 'axway',
    kind: 'work',
    period: 'Oct 2016 – Dec 2016',
    title: 'Mobile App Support and Operations Intern',
    org: 'Axway',
    place: 'Phoenix, Arizona',
  },
  {
    id: 'asu',
    kind: 'study',
    period: 'Jan 2015 – Dec 2016',
    title: 'Master of Computer Science',
    org: 'Arizona State University',
    place: 'Tempe, Arizona',
  },
  {
    id: 'infosys',
    kind: 'work',
    period: 'Feb 2011 – Jun 2014',
    title: 'Senior Systems Engineer',
    org: 'Infosys Technologies Ltd.',
    place: 'Chennai, India',
    body: [
      'Java full-stack developer for Infosys’s client Apple Inc. (Sunnyvale, California), working on iTunes’ internal data aggregation and royalties approval software.',
    ],
  },
  {
    id: 'amrita',
    kind: 'study',
    period: 'Jul 2007 – Jun 2011',
    title: 'B.Tech in Computer Science and Engineering',
    org: 'Amrita School of Engineering',
    place: 'Coimbatore, India',
  },
];
