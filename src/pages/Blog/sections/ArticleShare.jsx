import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Link as LinkIcon, MessageCircle } from 'lucide-react';

export default function ArticleShare({ title, image }) {
  const { pathname } = useLocation();
  const [feedback, setFeedback] = useState('');
  const origin = import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://essrafoods.com');
  const url = new URL(pathname, origin).href;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const buttonClass = 'inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#e4d7c7] bg-white text-[#741b1e] transition-colors hover:border-[#741b1e] hover:bg-[#f7eeee] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#741b1e]';

  async function copyLink(instagram = false) {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback(instagram ? 'Link copied. Paste it into Instagram to share.' : 'Article link copied.');
    } catch {
      setFeedback('Copy the page address from your browser to share this article.');
    }
  }

  async function share(instagram = false) {
    if (!navigator.share) return copyLink(instagram);
    try {
      await navigator.share({ title, url });
      setFeedback('Article shared.');
    } catch (error) {
      if (error.name !== 'AbortError') await copyLink(instagram);
    }
  }

  const links = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, icon: <Facebook size={19} strokeWidth={1.4} /> },
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, icon: <MessageCircle size={18} strokeWidth={1.6} /> },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, icon: <Linkedin size={18} strokeWidth={1.8} /> },
    { name: 'Pinterest', href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedTitle}&media=${encodeURIComponent(new URL(image, origin).href)}`, icon: <span aria-hidden="true" className="font-serif text-[23px] font-bold italic">p</span> },
  ];

  return (
    <div className="border-t border-[#e5ddcf] pt-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="mr-1 text-[14px] font-semibold text-[#252522]">Share this article :</p>
        {links.slice(0, 2).map((link) => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${link.name}`} className={buttonClass}>{link.icon}</a>)}
        <button type="button" aria-label="Share to Instagram using your device or copy article link" className={buttonClass} onClick={() => share(true)}><Instagram size={19} strokeWidth={1.6} /></button>
        {links.slice(2).map((link) => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${link.name}`} className={buttonClass}>{link.icon}</a>)}
        <button type="button" aria-label="More article sharing options" className={buttonClass} onClick={() => share()}><MessageCircle size={18} strokeWidth={1.3} /></button>
        <button type="button" aria-label="Copy article link" className={buttonClass} onClick={() => copyLink()}><LinkIcon size={21} strokeWidth={2} /></button>
      </div>
      <p role="status" className="mt-2 text-[12px] text-[#62514e]">{feedback}</p>
    </div>
  );
}
