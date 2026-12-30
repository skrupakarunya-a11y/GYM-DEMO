'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Languages,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/logo';
import { Badge, Button, Input } from '@/components/ui/primitives';
import { HeroParallax, GYM_PARALLAX_ITEMS } from '@/components/blocks/hero-parallax';
import { EdgeBlurMarqueeHero } from '@/components/ui/edge-blur-marquee-hero';
import { ParallaxComponent } from '@/components/ui/parallax-scrolling';
import { TransformQrCard } from '@/components/shared/transform-qr-card';
import type { UserRole } from '@/types/database';

const CERTIFICATIONS = [
  'ACSM (American College of Sports Medicine)',
  'NSCA (National Strength & Conditioning Association)',
  'ACE (American Council on Exercise)',
  'Master Personal Trainer',
  'Diploma in Bodybuilding Specialist (London University)',
];

const SPECIALIZATIONS = [
  'Clinical Nutrition',
  'Crossfit',
  'HIIT',
  'Home Workouts',
  'Pain Management',
  'Physiotherapy',
  'Powerlifting',
  'Sports Nutrition',
  'Sports Specific Training',
  'Strength Training',
  'Weightlifting',
  'Wellbeing',
  'Women Health Specialization',
  'Bodybuilding Transformation',
];

export function LoginClient({
  supabaseReady,
  gymName,
}: {
  supabaseReady: boolean;
  gymName: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coachModalOpen, setCoachModalOpen] = useState(false);
  const [coachTilt, setCoachTilt] = useState({ rx: 0, ry: 0 });

  async function handleSupabaseLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Login failed');
        setLoading(false);
        return;
      }
      toast.success('Welcome back!');
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      toast.error('Network error while signing in.');
      setLoading(false);
    }
  }

  async function handleDemoLogin(role: UserRole) {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Demo login failed');
        setLoading(false);
        return;
      }
      toast.success(`Entered Demo Mode as ${role.toUpperCase()}`);
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      toast.error('Failed to start demo session');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-zinc-100">
      {/* Cinematic Split-Screen Hero */}
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
        {/* Left Cinematic Visual Panel */}
        <div className="relative lg:col-span-7 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-white/[0.01] p-8 sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-violet-600/15 blur-[150px]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-sky-500/10 blur-[140px]" />

          <div className="relative z-10 flex items-center justify-between">
            <BrandLogo gymName={gymName} />
            <a
              href="tel:07702553859"
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              077025 53859
            </a>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 my-12 space-y-6"
          >
            <Badge variant="lime" className="tracking-widest uppercase">
              IRONCORE FITNESS — BEYOND LIMITS
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] metallic-text">
              BUILD STRONGER.
              <br />
              <span className="text-rose-500" style={{ WebkitTextFillColor: '#9f1239' }}>
                MANAGE SMARTER.
              </span>
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-zinc-400 leading-relaxed">
              Precision member operations, 3D personal training diet accountability, WhatsApp Cloud
              API meal photo automation, and verified UPI billing — engineered for{' '}
              <strong className="text-zinc-200">{gymName}</strong>.
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-xl">
              {[
                { v: '23+', l: 'Years Exp' },
                { v: '2,500+', l: 'Clients Coached' },
                { v: '4', l: 'Languages' },
                { v: '5+', l: 'Certifications' },
              ].map((s) => (
                <div
                  key={s.l}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 backdrop-blur-sm"
                >
                  <div className="text-xl font-black text-rose-500">{s.v}</div>
                  <div className="text-[11px] text-zinc-400">{s.l}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400 border-t border-white/[0.06] pt-6">
            <a
              href="https://maps.app.goo.gl/7U11gSJCbmX8zScS9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-rose-500 transition-colors"
            >
              <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
              <span>Anjaiah Nagar, Bowenpally, Hyderabad 500009</span>
            </a>
            <button
              type="button"
              onClick={() => setCoachModalOpen(true)}
              className="text-violet-300 hover:text-white hover:underline font-medium cursor-pointer"
            >
              Meet Master Coach →
            </button>
          </div>
        </div>

        {/* Right Glassmorphism Login Panel */}
        <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-12 bg-transparent">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-md rounded-2xl border border-white/10 glass-surface p-6 sm:p-8 shadow-2xl neon-glow"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Portal Access</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Admin, Trainer &amp; Member role-based sign in
                </p>
              </div>
              <Badge variant={supabaseReady ? 'success' : 'warning'}>
                {supabaseReady ? 'Live Auth' : 'Demo Mode'}
              </Badge>
            </div>

            {supabaseReady ? (
              <form onSubmit={handleSupabaseLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@ironcore.fit"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-zinc-400 hover:text-white cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  <Zap className="h-4 w-4" />
                  {loading ? 'Authenticating...' : 'Sign In to Portal'}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
                  <strong>Demo Mode Active:</strong> Explore every portal below, or add Supabase
                  credentials in <code>.env.local</code> for live database persistence.
                </div>

                <div className="grid gap-2.5">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full justify-start"
                    onClick={() => handleDemoLogin('admin')}
                    disabled={loading}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Continue as Admin / Gym Owner</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full justify-start"
                    onClick={() => handleDemoLogin('trainer')}
                    disabled={loading}
                  >
                    <UserCheck className="h-4 w-4 text-rose-500" />
                    <span>Continue as Coach (Mohammed Rahemathkhan)</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full justify-start"
                    onClick={() => handleDemoLogin('member')}
                    disabled={loading}
                  >
                    <User className="h-4 w-4 text-sky-400" />
                    <span>Continue as Member (Rahul Sharma)</span>
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* WebGL Edge-Blur Liquid Tunnel Marquee */}
      <section className="h-[460px] sm:h-[560px] lg:h-[680px] w-full border-t border-white/[0.08]">
        <EdgeBlurMarqueeHero
          images={GYM_PARALLAX_ITEMS.map((item) => ({ src: item.thumbnail, alt: item.title }))}
          headline="IRONCORE IN MOTION"
          headlineAs="h2"
          subheadline="Drag any row to explore our strength, bodybuilding, nutrition, and global online coaching culture."
          buttonText="Meet Master Coach"
          buttonHref="#coach-profile"
          onButtonClick={() => setCoachModalOpen(true)}
          background="transparent"
          backdropColor="#08090d"
          headlineColor="#FFFFFF"
          subheadlineColor="#CBD5E1"
          buttonColor="#7C3AED"
          buttonTextColor="#FFFFFF"
        />
      </section>

      {/* 3D Perspective Scroll Parallax Showcase */}
      <HeroParallax />

      {/* Multi-layer GSAP + Lenis Parallax Showcase */}
      <ParallaxComponent />

      {/* Founder & Master Trainer Showcase Section */}
      <section
        id="coach-profile"
        className="mx-auto max-w-7xl px-6 py-16 border-t border-white/[0.07] space-y-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <button
              type="button"
              onClick={() => setCoachModalOpen(true)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl cursor-pointer text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/master-coach.jpg"
                alt="Mohammed Rahemathkhan - Founder & Master Trainer"
                className="h-64 sm:h-80 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <Badge variant="lime">FOUNDER &amp; MASTER TRAINER</Badge>
                <span className="text-xs font-semibold text-white/90 group-hover:text-violet-300 transition-colors">
                  Click for Spotlight →
                </span>
              </div>
            </button>
            <h2 className="text-3xl font-black text-white">Mohammed Rahemathkhan</h2>
            <p className="text-sm text-zinc-400">
              Master Personal Trainer | Bodybuilding Transformation Specialist
            </p>
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-semibold text-rose-500 uppercase tracking-wider">
                <Languages className="h-4 w-4" />
                Languages Spoken
              </div>
              <div className="flex flex-wrap gap-2">
                {['English', 'Hindi', 'Telugu', 'Urdu'].map((lang) => (
                  <Badge key={lang}>{lang}</Badge>
                ))}
              </div>
              <div className="pt-2 flex items-center gap-2 font-semibold text-rose-500 uppercase tracking-wider">
                <Globe className="h-4 w-4" />
                Availability
              </div>
              <p className="text-zinc-300 flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-rose-500" />
                In-person (Bowenpally Branch) &amp; Online (USA | Australia | Sweden | Germany)
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-3">
              <h3 className="text-lg font-bold text-white">About Coach</h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                With over <strong className="text-rose-500">23 years</strong> of hands-on
                experience and <strong className="text-rose-500">2,500+ clients coached</strong>,
                Mohammed Rahemathkhan is a renowned bodybuilding transformation specialist,
                certified nutritionist, and dietitian serving clients in Hyderabad and globally
                across the USA, Australia, Sweden, and Germany.
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-rose-500 flex items-center gap-2">
                <Award className="h-4 w-4" />
                Certifications &amp; Credentials
              </h3>
              <div className="flex flex-wrap gap-2">
                {CERTIFICATIONS.map((c) => (
                  <Badge key={c} variant="lime">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                Specializations
              </h3>
              <div className="flex flex-wrap gap-2">
                {SPECIALIZATIONS.map((s) => (
                  <Badge key={s}>{s}</Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Animated Master Coach Spotlight Modal */}
      <AnimatePresence>
        {coachModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCoachModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                setCoachTilt({ rx: -y * 6, ry: x * 6 });
              }}
              onMouseLeave={() => setCoachTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `perspective(1000px) rotateX(${coachTilt.rx}deg) rotateY(${coachTilt.ry}deg)`,
              }}
              className="relative my-auto w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-violet-500/35 bg-[#0c0e16]/95 shadow-[0_0_60px_-10px_rgba(124,58,237,0.45)] transition-transform duration-150"
            >
              <button
                type="button"
                onClick={() => setCoachModalOpen(false)}
                aria-label="Close Master Coach Spotlight"
                className="absolute right-4 top-4 z-20 rounded-full border border-white/15 bg-black/60 p-2 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="relative md:col-span-5 h-72 md:h-auto overflow-hidden">
                  <motion.img
                    initial={{ scale: 1.15, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    src="/images/master-coach.jpg"
                    alt="Mohammed Rahemathkhan"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent via-transparent to-[#0c0e16]" />
                </div>

                <motion.div
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.12 }}
                  className="md:col-span-7 p-6 sm:p-8 space-y-4"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-violet-300">
                    <Sparkles className="h-3 w-3" />
                    Founder &amp; Master Trainer
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-white">
                      Mohammed Rahemathkhan
                    </h3>
                    <p className="text-xs sm:text-sm text-sky-400 font-medium mt-1">
                      Master Personal Trainer | Bodybuilding Transformation Specialist
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-center">
                      <div className="text-lg font-black text-white">23+</div>
                      <div className="text-[10px] text-zinc-400">Years Exp</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-center">
                      <div className="text-lg font-black text-white">2,500+</div>
                      <div className="text-[10px] text-zinc-400">Clients</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-center">
                      <div className="text-lg font-black text-white">5+</div>
                      <div className="text-[10px] text-zinc-400">Certifications</div>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Certified nutritionist, dietitian &amp; transformation specialist coaching
                    in-person at Bowenpally, Hyderabad and online across USA, Australia, Sweden
                    &amp; Germany.
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <a href="tel:07702553859">
                      <Button size="sm">
                        <Phone className="h-3.5 w-3.5" />
                        Call 077025 53859
                      </Button>
                    </a>
                    <a
                      href="#coach-motivation"
                      onClick={() => setCoachModalOpen(false)}
                    >
                      <Button size="sm" variant="outline">
                        Scroll Down · New Member Motivation ↓
                      </Button>
                    </a>
                  </div>
                </motion.div>
              </div>

              {/* Scrollable New Member Motivation Strip inside Spotlight */}
              <div className="border-t border-white/10 bg-white/[0.02] p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="sm:col-span-5 overflow-hidden rounded-2xl border border-rose-500/35 shadow-lg shadow-rose-950/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/coach-beginning.jpg"
                      alt="It is just a beginning - Mohammed Rahemathkhan"
                      className="h-44 w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </motion.div>
                  <div className="sm:col-span-7 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-400">
                      FOR NEW MEMBERS JOINING TODAY
                    </span>
                    <p className="text-sm sm:text-base font-bold text-white leading-snug">
                      &ldquo;Every champion started with Day 1. Show up, trust the process, and
                      let&apos;s build your strongest version together — It is just a
                      beginning!&rdquo;
                    </p>
                    <p className="text-xs text-zinc-400">
                      — Coach Mohammed Rahemathkhan · Team Muscle / IronCore Fitness
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Scroll-Down New Member Motivation Section */}
      <section
        id="coach-motivation"
        className="mx-auto max-w-7xl px-6 pb-20 pt-4 space-y-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-3xl border border-rose-800/40 bg-white/[0.03] backdrop-blur-md p-6 sm:p-10 shadow-2xl"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-rose-900/25 blur-[120px]" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge variant="lime">NEW MEMBER MOTIVATION · DAY 1</Badge>
              <h3 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                &ldquo;Every champion started with Day 1. Show up, trust the process, and let&apos;s
                build your strongest version together.&rdquo;
              </h3>
              <p className="text-sm sm:text-base text-rose-300 font-semibold">
                It is just a beginning! — Coach Mohammed Rahemathkhan
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href="tel:07702553859">
                  <Button size="md">
                    <Phone className="h-4 w-4" />
                    Start Your Journey · 077025 53859
                  </Button>
                </a>
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.03, rotate: -1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-rose-500/40 shadow-[0_0_40px_-8px_rgba(159,18,57,0.5)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coach-beginning.jpg"
                alt="It is just a beginning - New Member Motivation"
                className="h-64 sm:h-80 lg:h-96 w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090d]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs">
                <span className="rounded-full bg-rose-900/90 border border-rose-400/40 px-3 py-1 font-bold text-white">
                  IT IS JUST A BEGINNING!
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        <TransformQrCard />
      </section>
    </div>
  );
}
