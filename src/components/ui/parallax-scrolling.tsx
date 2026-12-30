'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Dumbbell } from 'lucide-react';

export function ParallaxComponent({
  subtitle = 'IRONCORE · TEAM MUSCLE FITNESS',
}: {
  title?: string;
  subtitle?: string;
}) {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const triggerElement = parallaxRef.current?.querySelector('[data-parallax-layers]');
    let ctx: gsap.Context | undefined;

    if (triggerElement) {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerElement,
            start: '0% 100%',
            end: '100% 0%',
            scrub: true,
          },
        });

        const layers = [
          { layer: '1', yPercent: 28 },
          { layer: '2', yPercent: 16 },
          { layer: '3', yPercent: 10 },
        ];

        layers.forEach((layerObj, idx) => {
          tl.to(
            triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
            {
              yPercent: layerObj.yPercent,
              scale: layerObj.layer === '1' ? 1.1 : 1,
              ease: 'none',
            },
            idx === 0 ? undefined : '<'
          );
        });
      }, parallaxRef);
    }

    return () => {
      ctx?.revert();
    };
  }, []);

  return (
    <div className="parallax border-y border-white/[0.08] bg-transparent" ref={parallaxRef}>
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow" />
          <div data-parallax-layers className="parallax__layers">
            {/* Layer 1: Full-clarity large Train Beyond Limits background photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/beyond-limits-bg.jpg"
              loading="eager"
              data-parallax-layer="1"
              alt="Train Beyond Limits - IronCore Fitness"
              className="parallax__layer-img opacity-100 object-cover object-center"
            />
            {/* Layer 3: Crisp animated TRAIN BEYOND LIMITS typography */}
            <div data-parallax-layer="3" className="parallax__layer-title px-4 text-center">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45 }}
                className="mb-4 inline-block rounded-full border border-rose-500/40 bg-black/55 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.35em] text-rose-300 backdrop-blur-sm"
              >
                {subtitle}
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="parallax__title italic uppercase drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]"
              >
                <span className="text-white">TRAIN </span>
                <span className="text-rose-500">BEYOND </span>
                <span className="text-white">LIMITS</span>
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
                className="mt-4 h-1.5 w-56 sm:w-72 origin-center rounded-full bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-[0_0_20px_rgba(244,63,94,0.8)]"
              />
            </div>
          </div>
          <div className="parallax__fade" />
        </div>
      </section>

      <section className="parallax__content">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-900/25 text-rose-300 shadow-[0_0_30px_-5px_rgba(159,18,57,0.5)]">
            <Dumbbell className="h-7 w-7" />
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-300">
            SCROLL TO EXPLORE COACH &amp; CREDENTIALS
          </p>
        </div>
      </section>
    </div>
  );
}
