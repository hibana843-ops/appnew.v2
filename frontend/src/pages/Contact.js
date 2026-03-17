import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { toast } from 'sonner';

const CONTACT_TEXTS = [
  'Get in Touch', 'Contact Us', 'Have a question or need a quote? Our team is ready to help.',
  'Contact Information', 'Visit Our Showroom', 'Call Us', 'Email Us', 'Opening Hours',
  'Send Us a Message', 'Fill out the form below and we\'ll get back to you within 24 hours.',
  'Full Name', 'Email Address', 'Phone Number', 'Subject', 'Message',
  'Select a subject', 'Request a Quote', 'Product Enquiry', 'Installation Query', 'Aftercare / Warranty', 'Other',
  'Send Message', 'Message sent! We\'ll get back to you within 24 hours.'
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const { t } = useTranslation(CONTACT_TEXTS);

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(t['Message sent! We\'ll get back to you within 24 hours.'] || 'Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[300px] flex items-center bg-[#1C1C1E]">
        <div className="container mx-auto px-4 pt-20">
          <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Get in Touch'] || 'Get in Touch'}</p>
          <h1 className="text-4xl lg:text-6xl text-white font-serif" data-testid="contact-title">{t['Contact Us'] || 'Contact Us'}</h1>
          <p className="text-white/60 mt-3 max-w-lg">{t['Have a question or need a quote? Our team is ready to help.'] || 'Have a question or need a quote? Our team is ready to help.'}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h3 className="font-serif text-xl text-[#1C1C1E] mb-6">{t['Contact Information'] || 'Contact Information'}</h3>
              <div className="space-y-6">
                {[
                  { icon: MapPin, title: 'Visit Our Showroom', lines: ['Unit 5, Wombwell Lane', 'Barnsley, S70 3NS', 'South Yorkshire'] },
                  { icon: Phone, title: 'Call Us', lines: ['01226 234 567', '07700 900 123 (Mobile)'] },
                  { icon: Mail, title: 'Email Us', lines: ['info@barnsleywindow.co.uk', 'sales@barnsleywindow.co.uk'] },
                  { icon: Clock, title: 'Opening Hours', lines: ['Mon-Fri: 8:00 - 18:00', 'Saturday: 9:00 - 16:00', 'Sunday: Closed'] },
                ].map(item => (
                  <div key={item.title} className="flex gap-4">
                    <div className="w-10 h-10 bg-red-600/10 flex items-center justify-center rounded-sm shrink-0">
                      <item.icon className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#1C1C1E] mb-1">{t[item.title] || item.title}</p>
                      {item.lines.map((line, i) => (
                        <p key={i} className="text-sm text-gray-500">{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="bg-gray-100 rounded-sm h-64 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Barnsley, South Yorkshire</p>
                <p className="text-xs text-gray-400">S70 3NS</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-100 rounded-sm p-8 lg:p-10">
              <h3 className="font-serif text-2xl text-[#1C1C1E] mb-2">{t['Send Us a Message'] || 'Send Us a Message'}</h3>
              <p className="text-gray-500 text-sm mb-8">{t['Fill out the form below and we\'ll get back to you within 24 hours.'] || 'Fill out the form below and we\'ll get back to you within 24 hours.'}</p>

              <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">{t['Full Name'] || 'Full Name'} *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-colors"
                      placeholder="John Smith"
                      data-testid="contact-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">{t['Email Address'] || 'Email Address'} *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-colors"
                      placeholder="john@example.com"
                      data-testid="contact-email"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">{t['Phone Number'] || 'Phone Number'}</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-colors"
                      placeholder="01226 234 567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">{t['Subject'] || 'Subject'} *</label>
                    <select
                      required
                      value={form.subject}
                      onChange={e => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-colors bg-white"
                      data-testid="contact-subject"
                    >
                      <option value="">{t['Select a subject'] || 'Select a subject'}</option>
                      <option value="quote">{t['Request a Quote'] || 'Request a Quote'}</option>
                      <option value="product">{t['Product Enquiry'] || 'Product Enquiry'}</option>
                      <option value="installation">{t['Installation Query'] || 'Installation Query'}</option>
                      <option value="aftercare">{t['Aftercare / Warranty'] || 'Aftercare / Warranty'}</option>
                      <option value="other">{t['Other'] || 'Other'}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t['Message'] || 'Message'} *</label>
                  <textarea
                    required
                    rows={6}
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-colors resize-none"
                    placeholder="Tell us about your project..."
                    data-testid="contact-message"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-red-600 text-white px-8 py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm flex items-center gap-2"
                  data-testid="contact-submit"
                >
                  <Send className="w-4 h-4" /> {t['Send Message'] || 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
