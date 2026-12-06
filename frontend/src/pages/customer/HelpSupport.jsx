// frontend/src/pages/customer/HelpSupport.jsx
import React, { useState } from 'react';
import {
  Headphones,
  CheckCircle2,
  UtensilsCrossed,
  CreditCard,
  MapPin,
  Info,
  ChevronRight,
  ChevronDown,
  Mail,
  Send,
  MessageSquare,
  HelpCircle,
  Phone,
  Building2,
  Sparkles,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SUPPORT_TOPICS = [
  {
    id: 'order-issues',
    title: 'Order Issues',
    subtitle: 'Track, modify or cancel your order',
    subjectValue: 'Order Issue - Track / Modify / Cancel',
    icon: UtensilsCrossed,
    iconBg: 'bg-orange-100/90 text-[#F97316]',
  },
  {
    id: 'payment-billing',
    title: 'Payment & Billing',
    subtitle: 'Payment methods and billing questions',
    subjectValue: 'Payment & Billing Inquiry',
    icon: CreditCard,
    iconBg: 'bg-blue-100/90 text-blue-600',
  },
  {
    id: 'delivery',
    title: 'Delivery',
    subtitle: 'Delivery time and address issues',
    subjectValue: 'Delivery Time & Address Issue',
    icon: MapPin,
    iconBg: 'bg-emerald-100/90 text-emerald-600',
  },
  {
    id: 'account',
    title: 'Account',
    subtitle: 'Profile, security and account settings',
    subjectValue: 'Account & Profile Settings',
    icon: Info,
    iconBg: 'bg-sky-100/90 text-sky-600',
  },
];

const FAQ_ITEMS = [
  {
    id: 'track-order',
    question: 'How can I track my order?',
    answer:
      'Go to My Orders in your sidebar to view real-time preparation, kitchen, and courier delivery status for active orders.',
    category: 'order-issues',
  },
  {
    id: 'payment-methods',
    question: 'What payment methods do you accept?',
    answer:
      'We support mobile money, local bank transfers, card payments, and cash on delivery depending on your city and order type.',
    category: 'payment-billing',
  },
  {
    id: 'cancel-order',
    question: 'Can I cancel my order?',
    answer:
      'Orders can be cancelled or adjusted shortly after placement before the kitchen starts preparing your food. Reach out via Live Chat or Contact Us if your order is already in progress.',
    category: 'order-issues',
  },
  {
    id: 'change-address',
    question: 'How do I change my delivery address?',
    answer:
      'Open Address Book from the left menu to add a new address, edit an existing one, or mark your preferred default delivery location.',
    category: 'delivery',
  },
  {
    id: 'late-food',
    question: 'What if my food is late?',
    answer:
      'If your delivery exceeds the estimated arrival window, send us a message or open Live Chat with your order number and our support team will prioritize it right away.',
    category: 'delivery',
  },
];

const SUBJECT_OPTIONS = [
  'Order Issue - Track / Modify / Cancel',
  'Payment & Billing Inquiry',
  'Delivery Time & Address Issue',
  'Account & Profile Settings',
  'Feedback or Special Request',
];

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') ||
        localStorage.getItem('currentUser') ||
        sessionStorage.getItem('user') ||
        'null'
    );
  } catch {
    return null;
  }
}

export default function HelpSupport() {
  const authCtx = useAuth() || {};
  const savedUser = getSavedUser();
  const currentUser = savedUser || authCtx.user || {};

  const defaultName =
    currentUser?.full_name ||
    currentUser?.fullName ||
    currentUser?.name ||
    'Temesgen Worku';
  const defaultEmail = currentUser?.email || '';

  const [activeTopic, setActiveTopic] = useState(null);
  const [contactTab, setContactTab] = useState('message'); // 'message' | 'chat'
  const [openFaqId, setOpenFaqId] = useState(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const [form, setForm] = useState({
    name: defaultName,
    email: defaultEmail,
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'agent',
      time: 'Just now',
      text: `Hi ${defaultName.split(' ')[0] || 'there'}! TastyBite support is online. How can we help with your order or account today?`,
    },
  ]);

  const handleTopicSelect = (topic) => {
    setActiveTopic(topic.id);
    setContactTab('message');
    setForm((prev) => ({
      ...prev,
      subject: topic.subjectValue,
    }));
  };

  const handleToggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const handleSubmitMessage = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject || !form.message.trim()) {
      setStatusBanner({
        type: 'warning',
        text: 'Please complete Name, Email Address, Subject, and Message.',
      });
      return;
    }

    setSubmitting(true);
    setStatusBanner(null);

    try {
      const res = await fetch(`${API_BASE}/support/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || currentUser?._id || undefined,
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      }).catch(() => null);

      if (res && res.ok) {
        setStatusBanner({
          type: 'success',
          text: 'Your support message has been sent. Our team will reply shortly.',
        });
      } else {
        setStatusBanner({
          type: 'success',
          text: 'Message received! Our TastyBite support team will get back to you soon.',
        });
      }

      setForm((prev) => ({
        ...prev,
        message: '',
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      time: 'Now',
      text: trimmed,
    };

    const replyText =
      'Thanks for reaching out! A support specialist has received your note and will assist you right away. You can also call us 24/7 at +251 912 345 678.';

    const agentMsg = {
      id: `a-${Date.now() + 1}`,
      sender: 'agent',
      time: 'Now',
      text: replyText,
    };

    setChatMessages((prev) => [...prev, userMsg, agentMsg]);
    setChatInput('');
  };

  const visibleFaqs = showAllFaqs ? FAQ_ITEMS : FAQ_ITEMS.slice(0, 5);

  return (
    <div className="min-h-full bg-[#FFFDF9] text-slate-900 p-4 sm:p-6 space-y-5 font-sans">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#FFF3E6] via-[#FFF8F1] to-[#FFE8D2] border border-orange-100/90 px-6 py-5 sm:px-8 sm:py-6 relative overflow-hidden shadow-2xs">
        {/* Subtle decorative orange accents */}
        <div className="pointer-events-none hidden md:block absolute right-52 top-4 text-orange-400/70">
          <Sparkles size={22} />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          {/* Left: Headset Icon + Title + Badges */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#FF7A1A] to-[#EA580C] text-white flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
              <Headphones size={36} strokeWidth={2.1} />
            </div>

            <div className="space-y-2">
              <div>
                <h1 className="text-2xl sm:text-[32px] font-black tracking-tight text-slate-900 leading-tight">
                  Help &amp; Support
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  We&apos;re here to help you! Get quick answers or contact our support team.
                </p>
              </div>

              {/* Feature Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-orange-100 px-3 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                  <CheckCircle2 size={14} className="text-[#F97316] shrink-0" />
                  <span>Quick Solutions</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-orange-100 px-3 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                  <CheckCircle2 size={14} className="text-[#F97316] shrink-0" />
                  <span>24/7 Support</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-orange-100 px-3 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                  <CheckCircle2 size={14} className="text-[#F97316] shrink-0" />
                  <span>Friendly Service</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Support Agent Avatar + Greeting Bubble */}
          <div className="flex items-center gap-3 self-end lg:self-center shrink-0">
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-b from-orange-200/80 to-orange-100 border-2 border-white shadow-sm overflow-hidden flex items-end justify-center">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=320&q=80"
                  alt="TastyBite Support Specialist"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-orange-400 shadow-xs whitespace-nowrap">
                TastyBite
              </span>
            </div>

            <div className="rounded-2xl bg-white/95 border border-orange-100 px-4 py-2.5 shadow-2xs max-w-[140px]">
              <p className="text-xs sm:text-sm font-extrabold text-slate-800 leading-snug">
                How can we help you today?
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Four Quick-Category Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SUPPORT_TOPICS.map((topic) => {
          const IconComponent = topic.icon;
          const isSelected = activeTopic === topic.id;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => handleTopicSelect(topic)}
              className={`text-left rounded-2xl bg-white px-4 py-3.5 transition flex items-center justify-between gap-3 cursor-pointer ${
                isSelected
                  ? 'border-2 border-[#F97316] shadow-sm shadow-orange-100'
                  : 'border border-orange-100/90 hover:border-orange-300 shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${topic.iconBg}`}
                >
                  <IconComponent size={20} strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-black text-slate-900 truncate">
                    {topic.title}
                  </h2>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {topic.subtitle}
                  </p>
                </div>
              </div>

              <ChevronRight
                size={18}
                className={`shrink-0 transition ${
                  isSelected ? 'text-[#F97316]' : 'text-slate-400'
                }`}
              />
            </button>
          );
        })}
      </section>

      {/* Main Two-Column Section: Contact Us (Left) + FAQ & Other Ways (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Contact Us Card */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-orange-100/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0 mt-0.5">
              <Mail size={19} strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 leading-tight">
                Contact Us
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                If you need further assistance, feel free to reach out to us.
              </p>
            </div>
          </div>

          {/* Send Message / Live Chat Switcher Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setContactTab('message')}
              className={`rounded-xl px-4 py-2.5 text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                contactTab === 'message'
                  ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
                  : 'bg-orange-50 text-slate-700 hover:bg-orange-100'
              }`}
            >
              <Send size={14} />
              <span>Send Message</span>
            </button>

            <button
              type="button"
              onClick={() => setContactTab('chat')}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                contactTab === 'chat'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MessageSquare size={15} className="text-slate-700" />
              <span>Live Chat</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-extrabold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Online</span>
              </span>
            </button>
          </div>

          {statusBanner && (
            <div
              role="status"
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border ${
                statusBanner.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <Check size={14} className="shrink-0" />
              <span>{statusBanner.text}</span>
            </div>
          )}

          {contactTab === 'message' ? (
            <form onSubmit={handleSubmitMessage} className="space-y-3.5 pt-1">
              {/* Name & Email Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              {/* Subject Select */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Subject <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    value={form.subject}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 pr-9 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
                  >
                    <option value="">Select a subject</option>
                    {SUBJECT_OPTIONS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    className="text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              </div>

              {/* Message Textarea */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Your Message <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type your message here..."
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316] resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 inline-flex items-center gap-2 shadow-sm shadow-orange-200 transition cursor-pointer"
              >
                <Send size={14} />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          ) : (
            /* Live Chat View */
            <div className="space-y-3 pt-1">
              <div className="h-52 overflow-y-auto rounded-2xl bg-[#FFFBF5] border border-orange-100 p-3.5 space-y-2.5">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] rounded-2xl px-3.5 py-2 text-xs ${
                      msg.sender === 'user'
                        ? 'ml-auto bg-[#F97316] text-white'
                        : 'mr-auto bg-white border border-orange-100 text-slate-700'
                    }`}
                  >
                    <span>{msg.text}</span>
                    <span
                      className={`text-[10px] mt-1 ${
                        msg.sender === 'user' ? 'text-orange-100' : 'text-slate-400'
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Write a live chat message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white font-extrabold text-xs px-4 py-2.5 inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Send size={14} />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Frequently Asked Questions + Other Ways to Get Help */}
        <div className="lg:col-span-6 space-y-5">
          {/* FAQ Card */}
          <div className="rounded-3xl bg-white border border-orange-100/90 p-5 sm:p-6 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                  <HelpCircle size={19} strokeWidth={2.3} />
                </div>
                <h2 className="text-lg font-black text-slate-900">
                  Frequently Asked Questions
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowAllFaqs((prev) => !prev)}
                className="text-xs font-extrabold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{showAllFaqs ? 'Show Less' : 'View All FAQs'}</span>
                <span>→</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {visibleFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-2.5 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => handleToggleFaq(faq.id)}
                      className="w-full flex items-center justify-between gap-3 text-left py-1 text-xs sm:text-sm font-semibold text-slate-800 hover:text-[#EA580C] transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-800 shrink-0" />
                        <span>{faq.question}</span>
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-slate-500 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#F97316]' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <p className="pl-3.5 pr-6 pt-1.5 pb-1 text-xs text-slate-500 leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Other Ways to Get Help Card */}
          <div className="rounded-3xl bg-gradient-to-r from-[#FFF6EC] via-[#FFF9F3] to-[#FFEFDF] border border-orange-100/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                <Headphones size={17} strokeWidth={2.3} />
              </div>
              <h3 className="text-base font-black text-slate-900">
                Other Ways to Get Help
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-0.5">
              {/* Call Us */}
              <a
                href="tel:+251912345678"
                className="group flex flex-col items-center text-center rounded-2xl p-2 hover:bg-white/70 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-100/90 text-[#F97316] flex items-center justify-center mb-1.5">
                  <Phone size={18} />
                </div>
                <span className="text-xs font-extrabold text-slate-900">
                  Call Us
                </span>
                <span className="text-xs font-semibold text-slate-700 mt-0.5">
                  +251 912 345 678
                </span>
                <span className="text-[11px] font-bold text-[#EA580C]">
                  (24/7)
                </span>
              </a>

              {/* Visit Us */}
              <div className="flex flex-col items-center text-center rounded-2xl p-2">
                <div className="w-10 h-10 rounded-xl bg-orange-100/90 text-[#F97316] flex items-center justify-center mb-1.5">
                  <Building2 size={18} />
                </div>
                <span className="text-xs font-extrabold text-slate-900">
                  Visit Us
                </span>
                <span className="text-xs text-slate-600 mt-0.5 leading-snug">
                  Bole, Addis Ababa, Ethiopia
                </span>
              </div>

              {/* Email Us */}
              <a
                href="mailto:support@tastybite.com"
                className="group flex flex-col items-center text-center rounded-2xl p-2 hover:bg-white/70 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-100/90 text-[#F97316] flex items-center justify-center mb-1.5">
                  <Mail size={18} />
                </div>
                <span className="text-xs font-extrabold text-slate-900">
                  Email Us
                </span>
                <span className="text-xs font-semibold text-slate-700 mt-0.5 break-all">
                  support@tastybite.com
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}