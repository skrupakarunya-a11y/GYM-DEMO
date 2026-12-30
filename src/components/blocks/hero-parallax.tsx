'use client';

import React from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

export interface ParallaxShowcaseItem {
  title: string;
  link: string;
  thumbnail: string;
}

export const GYM_PARALLAX_ITEMS: ParallaxShowcaseItem[] = [
  {
    title: 'Strength & Hypertrophy',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Personal Training Pro',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Powerlifting Arena',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Clinical Sports Nutrition',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'HIIT & Conditioning',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Bodybuilding Contest Prep',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'CrossFit & Functional',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'WhatsApp Meal Tracking',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Athletic Recovery & Mobility',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Women Health Specialization',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Global Online Coaching',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Olympic Weightlifting',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Precision Macro Diets',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Pain Management & Rehab',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: '24/7 Smart Gym Portal',
    link: '#coach-profile',
    thumbnail:
      'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80',
  },
];

export const HeroParallax = ({
  products = GYM_PARALLAX_ITEMS,
}: {
  products?: ParallaxShowcaseItem[];
}) => {
  const firstRow = products.slice(0, 5);
  const secondRow = products.slice(5, 10);
  const thirdRow = products.slice(10, 15);
  const ref = React.useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const springConfig = { stiffness: 300, damping: 30, bounce: 100 };

  const translateX = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, 700]),
    springConfig
  );
  const translateXReverse = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -700]),
    springConfig
  );
  const rotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.35], [14, 0]),
    springConfig
  );
  const opacity = useSpring(
    useTransform(scrollYProgress, [0, 0.3], [0.45, 1]),
    springConfig
  );
  const rotateZ = useSpring(
    useTransform(scrollYProgress, [0, 0.35], [12, 0]),
    springConfig
  );
  const translateY = useSpring(
    useTransform(scrollYProgress, [0, 0.35], [-80, 20]),
    springConfig
  );

  return (
    <div
      ref={ref}
      className="py-16 md:py-24 overflow-x-clip antialiased relative flex flex-col self-auto bg-transparent border-t border-white/[0.07] [perspective:1000px] [transform-style:preserve-3d]"
    >
      <Header />
      <motion.div
        style={{
          rotateX,
          rotateZ,
          translateY,
          opacity,
        }}
      >
        <motion.div className="flex flex-row-reverse space-x-reverse space-x-5 sm:space-x-10 lg:space-x-16 mb-8 sm:mb-14">
          {firstRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateX}
              key={product.title}
            />
          ))}
        </motion.div>
        <motion.div className="flex flex-row mb-8 sm:mb-14 space-x-5 sm:space-x-10 lg:space-x-16">
          {secondRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateXReverse}
              key={product.title}
            />
          ))}
        </motion.div>
        <motion.div className="flex flex-row-reverse space-x-reverse space-x-5 sm:space-x-10 lg:space-x-16">
          {thirdRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateX}
              key={product.title}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export const Header = () => {
  return (
    <div className="max-w-7xl relative mx-auto py-16 md:py-28 px-4 w-full left-0 top-0 z-10">
      <p className="text-xs font-bold uppercase tracking-[0.35em] text-violet-400 mb-3">
        IRONCORE FITNESS · PROGRAMS &amp; ECOSYSTEM
      </p>
      <h2 className="text-3xl md:text-6xl font-black tracking-tight text-white">
        Train Harder. <br />
        <span className="text-sky-400">Go Beyond Limits.</span>
      </h2>
      <p className="max-w-2xl text-sm md:text-lg mt-6 text-zinc-300">
        Explore our 3D-accelerated training programs, personal coaching, clinical nutrition,
        and automated WhatsApp accountability built for real transformations.
      </p>
    </div>
  );
};

export const ProductCard = ({
  product,
  translate,
}: {
  product: ParallaxShowcaseItem;
  translate: MotionValue<number>;
}) => {
  return (
    <motion.div
      style={{
        x: translate,
      }}
      whileHover={{
        y: -18,
      }}
      className="group/product h-52 sm:h-72 lg:h-80 w-[15.5rem] sm:w-[22rem] lg:w-[26rem] relative flex-shrink-0 rounded-2xl overflow-hidden border border-white/10"
    >
      <Link href={product.link} className="block h-full w-full group-hover/product:shadow-2xl">
        <Image
          src={product.thumbnail}
          height={600}
          width={600}
          className="object-cover object-center absolute h-full w-full inset-0 transition-transform duration-500 group-hover/product:scale-105"
          alt={product.title}
        />
      </Link>
      <div className="absolute inset-0 h-full w-full opacity-20 group-hover/product:opacity-80 bg-gradient-to-t from-black via-black/40 to-transparent transition-opacity pointer-events-none" />
      <h3 className="absolute bottom-4 left-4 text-sm sm:text-base font-bold text-white group-hover/product:text-[#9f1239] transition-colors">
        {product.title}
      </h3>
    </motion.div>
  );
};
