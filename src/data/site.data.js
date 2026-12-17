import { policyNavigation } from './policyLinks';
import essraLogo from '@/assets/header/Essra Logo 1.png';

export const site = {
  name: 'ESSRA',
  tagline: 'Its your healthy food',
  description:
    'ESSRA crafts authentic Indian pantry staples, ready-to-cook flatbreads, and stone-ground spices with unwavering reverence for purity, traditional taste, and family vitality.',
  announcement: 'Free Shipping ** on orders over €49, throughout Germany',
  announcementNote: 'Free shipping on orders over €49 throughout Germany',
  logo: essraLogo,
  address: 'Plot No. 1, Muthamil Nagar, Madhananguppam Road,\nKallikuppam, Ambattur,\nChennai - 600053, Tamil Nadu, India',
  manufacturer: 'Siva Sakthi Food Products',
  phone: '+91 8056046101',
  email: 'essrafoods@gmail.com',
  certifications: [],
  socialLinks: [],
  seo: {
    title: 'ESSRA — Tradition you can taste. Quality you can trust.',
    description:
      'Discover ESSRA traditional Indian food products, cooking mixes and everyday pantry essentials.',
  },
};

export const supportLinks = [
  ...policyNavigation.map((page) => ({
    key: page.key,
    label: page.title,
    to: page.path,
  })),
  {
    label: 'Contact Us',
    key: 'contact',
    to: '/contact',
    text: `Reach our team at ${site.email} or call ${site.phone} for product and order enquiries.`,
  },
  {
    label: 'About Us',
    key: 'about',
    to: '/about',
    text: 'ESSRA crafts authentic Indian pantry staples, ready-to-cook flatbreads, and stone-ground spices.',
  },
];
