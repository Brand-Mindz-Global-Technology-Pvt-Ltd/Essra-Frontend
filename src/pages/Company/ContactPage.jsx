import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Archive,
  Handshake,
  Truck,
  ChevronRight,
  ChevronDown,
  Upload,
  Send,
} from 'lucide-react';
import SEO from '@/components/common/SEO';
import { site } from '@/data/site.data';
import { getContactOptions, sendContactMessage } from '@/lib/http/contactClient';
import contactPhoto from '@/assets/contact/Contact-banner.webp';

const fieldClass =
  'h-10 w-full min-w-0 rounded-md border border-transparent bg-[#f5f4f1] px-3 text-base text-[#202020] placeholder:text-[#a59b96] focus-visible:border-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:opacity-60 md:text-sm';
const labelClass =
  'mb-1 block text-[11px] font-medium leading-[1.4] tracking-[0.02em] text-[#202020] uppercase';
const sectionBackground =
  'bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,253,248,0.08)_0%,rgba(198,161,91,0)_70%),linear-gradient(to_bottom,#fffcf9_0%,#fbfbf9_100%)]';
const quickAnswers = [
  [
    'What makes your masala products different ?',
    'Our blends celebrate traditional South Indian flavours. Check each product’s description and ingredient list to find the right blend for your cooking.',
  ],
  [
    'Are your masalas 100% natural ?',
    'Please refer to the ingredient list on the individual pack for the exact ingredients in your chosen masala. Contact us if you need help with a specific product.',
  ],
  [
    'How are your masalas prepared ?',
    'Our process includes ingredient selection, cleaning, drying, milling, blending and sealed packing. See Our Process on the home page to learn more.',
  ],
  [
    'Do your masalas contain preservatives ?',
    'Our blends are made without added preservatives. Always check the ingredient list on your pack for product-specific information.',
  ],
  [
    'How should I store masala powders ?',
    'Keep the pack tightly closed in a cool, dry place away from direct sunlight and moisture. Use a clean, dry spoon and follow any storage instructions on the label.',
  ],
  [
    'What is the shelf life of your masala products ?',
    'Shelf life varies by product. Check the best-before date and storage instructions printed on your pack.',
  ],
];

export default function ContactPage() {
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [readingFile, setReadingFile] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const fileInput = useRef(null);
  const contact = location.state?.contact || {};
  useEffect(() => {
    let active = true;
    getContactOptions()
      .then((items) => {
        if (!active) return;
        setDepartments(items);
        setDepartmentId((current) => current || items[0]?.id || '');
        setDepartmentsError('');
      })
      .catch((loadError) => {
        if (active) setDepartmentsError(loadError.message);
      })
      .finally(() => {
        if (active) setDepartmentsLoading(false);
      });
    if (location.hash === '#contact-form')
      requestAnimationFrame(() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => { active = false; };
  }, [location.hash]);
  async function chooseFile(event) {
    const file = event.target.files?.[0];
    setAttachment(null);
    setError('');
    if (!file) return;
    if (
      !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(
        file.type,
      ) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError('Choose a PDF, JPEG, PNG or WebP file up to 2 MB.');
      event.target.value = '';
      return;
    }
    setReadingFile(true);
    try {
      const content = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () =>
          reject(new Error('This file could not be read.'));
        reader.readAsDataURL(file);
      });
      setAttachment({ filename: file.name, contentType: file.type, content });
    } catch (error) {
      setError(error.message);
      event.target.value = '';
    } finally {
      setReadingFile(false);
    }
  }
  async function submit(event) {
    event.preventDefault();
    if (busy || readingFile) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    // Build the API contract explicitly so legacy `subject` fields or other
    // form-only keys can never reach the strict backend schema.
    const payload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      orderId: values.orderId || '',
      departmentId,
      message: values.message,
      website: values.website || '',
      attachment,
    };
    if (!departmentId || !departments.some((item) => item.id === departmentId)) {
      setError('Please choose an available enquiry department.');
      return;
    }
    setBusy(true);
    setError('');
    setSent(false);
    try {
      await sendContactMessage(payload);
      form.reset();
      setAttachment(null);
      setSent(true);
    } catch (error) {
      setError(
        error.name === 'TimeoutError'
          ? 'The request timed out. Please try again.'
          : error.message || 'Unable to send your message. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="bg-[#fbfbf9] font-manrope text-[#202020]">
      <SEO
        title="Contact Us | ESSRA"
        description="Connect with ESSRA for product, delivery and order enquiries."
      />
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex min-h-[52px] w-full max-w-[var(--page-max)] items-center gap-2 px-6 text-[11px] sm:px-7"
      >
        <Link
          to="/"
          aria-label="Home"
          className="text-[#741b1e] focus-visible:outline-2 focus-visible:outline-brand-red"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2 1 12h4v10h5v-7h4v7h5V12h4L12 2Z" />
          </svg>
        </Link>
        <ChevronRight size={12} className="text-[#c9aaa3]" aria-hidden="true" />
        <span aria-current="page">Contact Us</span>
      </nav>
      <section
        aria-labelledby="contact-heading"
        className={`${sectionBackground} pt-5 pb-6 sm:pt-6 sm:pb-7`}
      >
        <div className="mx-auto w-full max-w-[1400px] px-6 sm:px-10">
          <h1
            id="contact-heading"
            className="mb-6 text-center font-dm-text text-[clamp(2rem,3vw,2.75rem)] font-normal leading-tight"
          >
            Connect With <em className="text-accent-red">ESSRA</em>
          </h1>
          <div className="grid items-stretch gap-6 md:grid-cols-[1.2fr_1fr] lg:gap-8">
            <div className="min-w-0 rounded-xl border border-[#e9e8e4] bg-white p-5 shadow-[0_3px_2px_rgba(37,35,31,0.18)] sm:p-6">
              <h2 className="mb-4 font-dm-text text-[22px] font-normal leading-tight lg:text-2xl">
                Send Us a Direct Message
              </h2>
              <form
                id="contact-form"
                onSubmit={submit}
                className="grid gap-3"
                aria-busy={busy}
              >
                <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>
                      Name <span className="text-brand-red">*</span>
                    </span>
                    <input
                      name="name"
                      autoComplete="name"
                      placeholder="Jane Doe"
                      required
                      defaultValue={contact.name || ''}
                      maxLength={100}
                      disabled={busy}
                      className={fieldClass}
                    />
                  </label>
                  <label>
                    <span className={labelClass}>
                      Email Address <span className="text-brand-red">*</span>
                    </span>
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="jane@example.com"
                      required
                      defaultValue={contact.email || ''}
                      maxLength={254}
                      disabled={busy}
                      className={fieldClass}
                    />
                  </label>
                  <label>
                    <span className={labelClass}>
                      Phone Number <span className="text-brand-red">*</span>
                    </span>
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+1 (555) 000-0000"
                      required
                      defaultValue={contact.phone || ''}
                      maxLength={30}
                      disabled={busy}
                      className={fieldClass}
                    />
                  </label>
                  <label>
                    <span className={labelClass}>
                      Order ID{' '}
                      <span className="text-[#8c827a]">(If Applicable)</span>
                    </span>
                    <input
                      name="orderId"
                      placeholder="01"
                      maxLength={80}
                      disabled={busy}
                      className={fieldClass}
                    />
                  </label>
                </div>
                <label>
                  <span className={labelClass}>
                    Subject / Inquiry Department{' '}
                    <span className="text-brand-red">*</span>
                  </span>
                  <span className="relative block">
                    <select
                      name="departmentId"
                      required
                      disabled={busy || departmentsLoading || !departments.length}
                      value={departmentId}
                      onChange={(event) => setDepartmentId(event.target.value)}
                      className={fieldClass + ' appearance-none pr-9'}
                    >
                      {departments.map((department) => (
                        <option key={department.id} value={department.id}>{department.name}</option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      fill="currentColor"
                      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </span>
                </label>
                {departmentsError && <p role="alert" className="text-xs text-brand-red">{departmentsError}</p>}
                <label>
                  <span className={labelClass}>
                    How Can We Help You?{' '}
                    <span className="text-brand-red">*</span>
                  </span>
                  <textarea
                    name="message"
                    placeholder="Tell us more about your product…"
                    required
                    minLength={10}
                    maxLength={5000}
                    disabled={busy}
                    rows={4}
                    className={
                      fieldClass.replace('h-10', '') +
                      ' h-[96px] min-h-[96px] resize-y py-2.5'
                    }
                  />
                </label>
                <div>
                  <label htmlFor="contact-attachment" className={labelClass}>
                    Attach Document
                  </label>
                  <div className="relative">
                    <input
                      ref={fileInput}
                      id="contact-attachment"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={chooseFile}
                      disabled={busy || readingFile}
                      className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-wait"
                      aria-describedby="contact-file-description"
                    />
                    <span
                      className={
                        fieldClass +
                        ' flex items-center gap-2 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-red'
                      }
                    >
                      <Upload
                        size={16}
                        className="flex-none"
                        aria-hidden="true"
                      />
                      <span
                        id="contact-file-description"
                        className="truncate text-[#8c827a]"
                      >
                        {attachment?.filename || 'Upload Files Here'}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="hidden" aria-hidden="true">
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </div>
                {error && (
                  <p
                    role="alert"
                    className="text-xs leading-relaxed text-brand-red"
                  >
                    {error}
                  </p>
                )}
                {sent && (
                  <p
                    role="status"
                    className="text-xs leading-relaxed text-product-name"
                  >
                    Your enquiry has been received by ESSRA. We’ll follow up using the contact details you provided.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy || readingFile || departmentsLoading || !departments.length || !departmentId}
                  className="inline-flex min-h-8 w-full items-center justify-center gap-2 rounded-full bg-[#a11a1a] px-5 py-2 font-manrope text-xs font-semibold lg:min-h-10 lg:text-sm text-white shadow-[0_3px_5px_rgb(37_35_31/0.12)] transition-colors hover:bg-deep-red focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-red disabled:cursor-wait disabled:opacity-60"
                >
                  <Send size={14} aria-hidden="true" />
                  {busy ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            </div>
            <div className="relative min-h-[380px] overflow-hidden rounded-[20px] bg-[#f1e8d9] md:min-h-0">
              {contactPhoto ? (
                <img
                  src={contactPhoto}
                  alt="A mother and child enjoying ESSRA dosa together"
                  width="720"
                  height="960"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Enquiry departments" className={sectionBackground}>
        <div className="mx-auto grid w-full max-w-[var(--page-max)] px-6 sm:px-12 md:grid-cols-3">
          {[
            {
              title: 'Product Enquiries',
              description: 'Learn more about our traditional food products.',
              Icon: Archive,
            },
            {
              title: 'Business Partnerships',
              description:
                'Connect with us for wholesale and distribution opportunities.',
              Icon: Handshake,
            },
            {
              title: 'Order Assistance',
              description: 'Get help with your orders and deliveries.',
              Icon: Truck,
            },
          ].map(({ title, description, Icon }) => (
            <div
              key={title}
              className="flex items-start gap-4 border-b border-[#ead0d1] px-5 py-6 last:border-0 md:justify-center md:border-r md:border-b-0 md:px-7 md:py-6"
            >
              <Icon
                aria-hidden="true"
                size={24}
                strokeWidth={1.8}
                className="mt-1 shrink-0 text-[#bf0013]"
              />
              <div>
                <h2 className="font-dm-text text-xl leading-tight text-[#242021]">
                  {title}
                </h2>
                <p className="mt-1 max-w-[210px] text-xs leading-[1.6] text-[#5a534e]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section
        aria-labelledby="location-heading"
        className={`${sectionBackground} pt-7 pb-8`}
      >
        <div className="mx-auto grid w-full max-w-[var(--page-max)] items-center gap-8 px-6 sm:px-12 md:grid-cols-[0.68fr_1fr] md:gap-10">
          <div className="py-7 text-center">
            <p className="flex items-center justify-center gap-3 text-xs font-medium text-[#bf0013] before:h-px before:w-5 before:bg-[#e91d23] after:h-px after:w-5 after:bg-[#e91d23]">
              OUR LOCATION
            </p>
            <h2
              id="location-heading"
              className="mt-3 font-dm-text text-[clamp(1.75rem,2.8vw,2.5rem)] leading-tight text-[#202020]"
            >
              Find Us in <em className="text-[#e91d23]">Chennai.</em>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#5a534e]">
              Rooted in tradition, bringing authentic flavours closer to you.
            </p>
          </div>
          <div className="relative h-[305px] overflow-hidden bg-[#eeeee9] sm:h-[340px] xl:h-[400px]">
            <iframe
              title="Siva Sakthi Food Products location in Chennai, India"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address.replace(/\n/g, ' '))}&z=16&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
            <div className="absolute bottom-2 left-2 max-w-[265px] border border-[#ead0d1] bg-white/95 px-3 py-3">
              <p className="text-[9px] font-semibold text-[#8c1116]">
                {site.manufacturer}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#5a534e]">
                {site.address}
              </p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address.replace(/\n/g, ' '))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex rounded-full bg-[#bf0013] px-4 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#8c1116] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bf0013]"
              >
                Get Directions
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="quick-answers-heading"
        className="bg-[#fbfbf9] bg-[linear-gradient(to_bottom,#fffcf9_0%,#fbfbf9_100%)] px-6 pt-8 pb-9 sm:px-12 sm:pb-12"
      >
        <div className="mx-auto max-w-[850px]">
          <p className="flex items-center justify-center gap-3 text-xs font-bold text-[#bf0013] before:h-px before:w-5 before:bg-[#e91d23] after:h-px after:w-5 after:bg-[#e91d23]">
            QUICK ANSWERS
          </p>
          <h2
            id="quick-answers-heading"
            className="mt-3 mb-8 text-center font-dm-text text-[clamp(1.75rem,2.8vw,2.5rem)] leading-tight text-[#202020]"
          >
            Questions? We’ve Got <em className="text-[#e91d23]">Answers.</em>
          </h2>
          <div className="grid gap-2.5">
            {quickAnswers.map(([question, answer]) => (
              <details
                key={question}
                className="group rounded-xl bg-white shadow-[0_2px_1px_rgba(0,0,0,0.22)]"
              >
                <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-3.5 py-3 text-sm font-semibold text-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bf0013] sm:text-base [&::-webkit-details-marker]:hidden">
                  {question}
                  <span
                    aria-hidden="true"
                    className="relative flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#f2f2fa] text-[#8984a9] before:absolute before:h-0.5 before:w-3 after:absolute after:h-3 after:w-0.5 before:bg-current after:bg-current group-open:after:hidden"
                  />
                </summary>
                <p className="px-3.5 pt-1 pb-4 text-sm leading-relaxed text-[#5a534e]">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
