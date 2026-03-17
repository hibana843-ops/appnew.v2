import { Shield, Award, Users, Clock, CheckCircle } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';

const ABOUT_IMG = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&h=600&fit=crop';

const ABOUT_TEXTS = [
  'About Us', 'Our Story', 'Over 20 years of crafting premium windows and doors for homes across South Yorkshire.',
  'Years Experience', 'Installations', 'Customer Rating', 'Guarantee',
  'Who We Are', 'Craftsmanship You Can Trust',
  'Founded in 2004, Barnsley Window has grown from a small family business into one of South Yorkshire\'s most trusted window and door specialists.',
  'Our team of experienced installers and designers work closely with every customer to ensure the perfect fit for their home.',
  'Secured by Design', 'All products meet PAS 24 security standards',
  'FENSA Registered', 'Fully certified and compliant installations',
  'Expert Team', '40+ skilled professionals at your service',
  'Fast Turnaround', 'Most orders delivered within 4-6 weeks',
  'Peace of Mind', 'Our 10-Year Guarantee',
  'All windows and doors covered for 10 years',
  'Includes frames, glass units, hardware, and seals',
  'Covers manufacturing defects and discolouration',
  'Transferable to new homeowners',
  'Backed by insurance-backed guarantee',
  'Free repairs or replacement within guarantee period',
  'How It Works', 'Our Installation Process',
  'Free Survey', 'We visit your home to take precise measurements and discuss your requirements.',
  'Custom Quote', 'Receive a detailed, no-obligation quote tailored to your exact specifications.',
  'Manufacturing', 'Your windows and doors are crafted to order using premium materials.',
  'Installation', 'Our expert fitting team installs everything to the highest standards.'
];

const stats = [
  { value: '20+', label: 'Years Experience' },
  { value: '15,000+', label: 'Installations' },
  { value: '4.8/5', label: 'Customer Rating' },
  { value: '10yr', label: 'Guarantee' },
];

export default function About() {
  const { t } = useTranslation(ABOUT_TEXTS);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[350px] lg:h-[450px] flex items-center">
        <div className="absolute inset-0">
          <img src={ABOUT_IMG} alt="Our workshop" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/90 via-[#1C1C1E]/60 to-transparent" />
        </div>
        <div className="container mx-auto px-4 relative z-10 pt-20">
          <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['About Us'] || 'About Us'}</p>
          <h1 className="text-4xl lg:text-6xl text-white font-serif" data-testid="about-title">{t['Our Story'] || 'Our Story'}</h1>
          <p className="text-white/60 mt-3 max-w-lg">{t['Over 20 years of crafting premium windows and doors for homes across South Yorkshire.'] || 'Over 20 years of crafting premium windows and doors.'}</p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#1C1C1E]">
        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-red-600 font-serif text-4xl lg:text-5xl mb-2">{s.value}</p>
                <p className="text-white/60 text-sm uppercase tracking-wider">{t[s.label] || s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Who We Are'] || 'Who We Are'}</p>
              <h2 className="text-3xl lg:text-4xl text-[#1C1C1E] font-serif mb-6">{t['Craftsmanship You Can Trust'] || 'Craftsmanship You Can Trust'}</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>{t['Founded in 2004, Barnsley Window has grown from a small family business into one of South Yorkshire\'s most trusted window and door specialists.'] || 'Founded in 2004, Barnsley Window has grown from a small family business into one of South Yorkshire\'s most trusted window and door specialists.'}</p>
                <p>{t['Our team of experienced installers and designers work closely with every customer to ensure the perfect fit for their home.'] || 'Our team of experienced installers and designers work closely with every customer to ensure the perfect fit for their home.'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, title: 'Secured by Design', desc: 'All products meet PAS 24 security standards' },
                { icon: Award, title: 'FENSA Registered', desc: 'Fully certified and compliant installations' },
                { icon: Users, title: 'Expert Team', desc: '40+ skilled professionals at your service' },
                { icon: Clock, title: 'Fast Turnaround', desc: 'Most orders delivered within 4-6 weeks' },
              ].map((item) => (
                <div key={item.title} className="bg-gray-50 p-6 rounded-sm">
                  <item.icon className="w-8 h-8 text-red-600 mb-3" />
                  <h3 className="font-semibold text-[#1C1C1E] mb-1">{t[item.title] || item.title}</h3>
                  <p className="text-sm text-gray-500">{t[item.desc] || item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee */}
      <section id="guarantee" className="py-20 bg-[#1C1C1E]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Peace of Mind'] || 'Peace of Mind'}</p>
            <h2 className="text-4xl text-white font-serif">{t['Our 10-Year Guarantee'] || 'Our 10-Year Guarantee'}</h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <div className="space-y-4">
              {[
                'All windows and doors covered for 10 years',
                'Includes frames, glass units, hardware, and seals',
                'Covers manufacturing defects and discolouration',
                'Transferable to new homeowners',
                'Backed by insurance-backed guarantee',
                'Free repairs or replacement within guarantee period',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 bg-white/5 p-4 rounded-sm">
                  <CheckCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span className="text-white/80">{t[item] || item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Installation */}
      <section id="installation" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['How It Works'] || 'How It Works'}</p>
            <h2 className="text-4xl text-[#1C1C1E] font-serif">{t['Our Installation Process'] || 'Our Installation Process'}</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Free Survey', desc: 'We visit your home to take precise measurements and discuss your requirements.' },
              { step: '02', title: 'Custom Quote', desc: 'Receive a detailed, no-obligation quote tailored to your exact specifications.' },
              { step: '03', title: 'Manufacturing', desc: 'Your windows and doors are crafted to order using premium materials.' },
              { step: '04', title: 'Installation', desc: 'Our expert fitting team installs everything to the highest standards.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <span className="text-red-600 font-serif text-5xl opacity-30">{item.step}</span>
                <h3 className="font-serif text-xl text-[#1C1C1E] mt-2 mb-3">{t[item.title] || item.title}</h3>
                <p className="text-sm text-gray-500">{t[item.desc] || item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
