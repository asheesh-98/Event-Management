"use client";

import { useEffect, useRef } from "react";
import type { Category } from "@/lib/validation";
import "./landing.css";

export type LandingEvent = {
  id: string;
  name: string;
  venue: string;
  category: Category;
  seatsAvailable: number;
};

const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093331_5998f443-1b9c-4b62-820c-8219c73c72c4.mp4";
const HERO_POSTER =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093215_b7826239-e451-4e15-b42b-d6bcf9497a32.png";
const CLOUD_A =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093216_44218665-b15e-4566-a2d4-2676ab03609d.png";
const CLOUD_B =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093215_0f37c0c3-f82c-485b-87dd-5a35b75a8782.png";
const TREE =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093215_95f11900-c4a0-49ad-bb2d-bb927dd594ee.png";
const NIGHT =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093217_cc690198-ad8c-4127-8734-8485bd878351.png";

const HERO_GLASS: Array<{ x: number; y: number; center?: boolean }> = [
  { x: 3, y: 64 },
  { x: 3, y: 71 },
  { x: 6.5, y: 71 },
  { x: 10, y: 71 },
  { x: 3, y: 78 },
  { x: -1, y: 70 },
  { x: 45.5, y: 76, center: true },
  { x: 49, y: 80, center: true },
  { x: 49, y: 76, center: true },
  { x: 52.5, y: 76, center: true },
  { x: 86, y: 58 },
  { x: 86, y: 67 },
  { x: 82, y: 76 },
  { x: 89.5, y: 76 },
  { x: 86, y: 84 },
];

const STEPS = [
  {
    title: "Find your night",
    text: "Search by city, category, date or price and filter the week down to the one night worth leaving the house for.",
    cloud: CLOUD_B,
  },
  {
    title: "Book in seconds",
    text: "Pick your seats and confirm with a live seat meter and a clear price breakdown. No checkout maze.",
    cloud: CLOUD_A,
  },
  {
    title: "Show up ready",
    text: "Your ticket lives in My bookings, ready to share or add to your calendar. Plans change? Cancel before it starts.",
    cloud: CLOUD_B,
  },
];

function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone === "1") return;
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text) return;
      const fragment = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement("span");
          span.className = "w";
          span.textContent = part;
          fragment.appendChild(span);
        }
      });
      node.parentNode?.replaceChild(fragment, node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if ((node as HTMLElement).tagName === "BR") return;
    Array.from(node.childNodes).forEach(walk);
  };
  walk(el);
  el.dataset.splitDone = "1";
}

function shortVenue(venue: string) {
  const first = venue.split(",")[0].trim();
  return first.split(/\s+/).slice(0, 2).join(" ");
}

export function LumaLanding({ events }: { events: LandingEvent[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  const liveCount = events.length;
  const seatsOpen = events.reduce((sum, event) => sum + event.seatsAvailable, 0);
  const categories = new Set(events.map((event) => event.category)).size;
  const venues = Array.from(
    new Set(events.map((event) => shortVenue(event.venue))),
  ).slice(0, 5);

  const cards = [
    { label: "Live events", value: liveCount, suffix: "" },
    { label: "Seats open", value: seatsOpen, suffix: "" },
    { label: "Categories", value: categories, suffix: "" },
    { label: "Venues", value: venues.length, suffix: "" },
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const htmlEl = document.documentElement;
    htmlEl.classList.add("lh-landing");
    document.body.classList.add("intro");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth <= 760;
    const backdrop = root.querySelector<HTMLElement>(".backdrop");

    let disposed = false;
    let lenis: any = null;
    let mm: any = null;
    let intro: any = null;
    let ticker: ((time: number) => void) | null = null;
    let flickerStart: (() => void) | null = null;
    const cleanups: Array<() => void> = [];

    const setCounters = (p: number) => {
      root.querySelectorAll<HTMLElement>(".card b").forEach((el) => {
        const to = Number(el.dataset.to ?? 0);
        el.textContent = `${Math.round(to * p).toLocaleString("en-IN")}${
          el.dataset.suf ?? ""
        }`;
      });
    };

    const finishSimple = () => {
      document.body.classList.remove("intro");
      if (backdrop) backdrop.style.display = "none";
      const app = root.querySelector<HTMLElement>("#lh-app");
      if (app) app.removeAttribute("style");
      const nav = root.querySelector<HTMLElement>(".nav");
      if (nav) nav.removeAttribute("style");
      root.querySelectorAll<HTMLElement>(".panel").forEach((panel, i) => {
        panel.classList.toggle("is-active", i === 0);
      });
      root.querySelectorAll<HTMLElement>(".split").forEach(splitWords);
      setCounters(1);
    };

    const boot = async () => {
      let gsap: any;
      let ScrollTrigger: any;
      let Lenis: any;
      try {
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        const lenisMod = await import("lenis");
        gsap = gsapMod.gsap ?? (gsapMod as any).default;
        ScrollTrigger = stMod.ScrollTrigger ?? (stMod as any).default;
        Lenis = lenisMod.default ?? (lenisMod as any).Lenis;
      } catch {
        finishSimple();
        return;
      }
      if (disposed) return;
      if (!gsap || !ScrollTrigger) {
        finishSimple();
        return;
      }
      gsap.registerPlugin(ScrollTrigger);

      root.querySelectorAll<HTMLElement>(".split").forEach(splitWords);

      /* petals */
      const petalField = root.querySelector<HTMLElement>("#lh-petals");
      if (petalField) {
        petalField.innerHTML = "";
        for (let i = 0; i < 18; i++) {
          const petal = document.createElement("span");
          petal.className = "petal";
          petal.style.left = `${Math.random() * 100}%`;
          petal.style.setProperty("--dx", `${Math.random() * 160 - 80}px`);
          petal.style.setProperty("--s", `${(0.6 + Math.random() * 0.8).toFixed(2)}`);
          petal.style.animationDuration = `${9 + Math.random() * 9}s`;
          petal.style.animationDelay = `${-Math.random() * 15}s`;
          petalField.appendChild(petal);
        }
      }

      /* faint grid squares */
      root.querySelectorAll<HTMLElement>(".sq-field").forEach((field) => {
        field.innerHTML = "";
        const count = Number(field.dataset.count ?? 22);
        for (let i = 0; i < count; i++) {
          const square = document.createElement("div");
          square.className = "grid-sq";
          square.style.width = "46px";
          square.style.height = "46px";
          square.style.left = `${Math.floor(Math.random() * 30) * 48 - 10}px`;
          square.style.top = `${Math.floor(Math.random() * 6) * 48 + 6}px`;
          field.appendChild(square);
          if (!reduce) {
            gsap.fromTo(
              square,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 1.2,
                yoyo: true,
                repeat: -1,
                delay: Math.random() * 4,
                repeatDelay: Math.random() * 3,
              },
            );
          }
        }
      });

      /* hero glass squares */
      const glassEls: HTMLElement[] = [];
      const glassField = root.querySelector<HTMLElement>("#lh-hero-glass");
      if (glassField) {
        glassField.innerHTML = "";
        HERO_GLASS.forEach((spec, index) => {
          if (isMobile && index % 2 === 1) return;
          const square = document.createElement("div");
          square.className = "glass";
          square.style.left = `${spec.x}%`;
          square.style.top = `${spec.y}%`;
          square.style.width = spec.center
            ? "clamp(28px,3.4vw,44px)"
            : "clamp(36px,5.4vw,74px)";
          square.style.aspectRatio = "1";
          glassField.appendChild(square);
          glassEls.push(square);
        });
      }

      setCounters(reduce ? 1 : 0);

      if (reduce) {
        finishSimple();
        return;
      }

      /* Lenis smooth scroll */
      if (Lenis) {
        lenis = new Lenis({
          duration: 1.25,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenis.on("scroll", ScrollTrigger.update);
        ticker = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
      }

      const onAnchor = (event: MouseEvent) => {
        const anchor = (event.target as HTMLElement)?.closest?.(
          'a[href^="#"]',
        ) as HTMLAnchorElement | null;
        if (!anchor || !root.contains(anchor)) return;
        const hash = anchor.getAttribute("href");
        if (!hash || hash === "#") return;
        const target = root.querySelector(hash);
        if (!target) return;
        event.preventDefault();
        if (lenis) lenis.scrollTo(target, { duration: 1.6 });
        else target.scrollIntoView({ behavior: "smooth" });
      };
      root.addEventListener("click", onAnchor);
      cleanups.push(() => root.removeEventListener("click", onAnchor));

      const startFlicker = () => {
        glassEls.forEach((square) => {
          gsap.to(square, {
            opacity: 0.15,
            duration: 0.9,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
            delay: Math.random() * 3,
            repeatDelay: 1 + Math.random() * 3,
          });
        });
      };
      flickerStart = startFlicker;

      const setupScroll = () => {
        const qsa = (selector: string): HTMLElement[] =>
          Array.from(root.querySelectorAll<HTMLElement>(selector));

        /* hero parallax */
        gsap.to("#lhTitle", {
          yPercent: -60,
          ease: "none",
          scrollTrigger: {
            trigger: root.querySelector(".hero"),
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        qsa(".hero [data-par]").forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.par ?? 0) * 2,
            ease: "none",
            scrollTrigger: {
              trigger: root.querySelector(".hero"),
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        });
        gsap.to(root.querySelector(".hero-media"), {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: root.querySelector(".hero"),
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        /* soft reveals */
        qsa(".reveal").forEach((el) => {
          gsap.from(el, {
            opacity: 0,
            y: 16,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
          });
        });

        /* split word reveals below the hero */
        qsa("section:not(.hero) .split").forEach((el) => {
          const words = el.querySelectorAll<HTMLElement>(".w");
          gsap.from(words, {
            opacity: 0,
            y: 22,
            filter: "blur(8px)",
            duration: 0.9,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 80%" },
          });
        });

        mm = gsap.matchMedia();

        mm.add("(min-width:901px)", () => {
          gsap.from(root.querySelectorAll(".card"), {
            y: 40,
            opacity: 0,
            stagger: 0.08,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: root.querySelector(".cards"),
              start: "top 70%",
            },
          });

          const proxy = { p: 0 };
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.querySelector(".stats"),
              start: "top top",
              end: "+=120%",
              pin: true,
              scrub: 1,
            },
          });
          tl.to(
            proxy,
            {
              p: 1,
              ease: "none",
              duration: 1,
              onUpdate: () => setCounters(proxy.p),
            },
            0,
          );
          tl.fromTo(
            "#lh-tree",
            { yPercent: 75 },
            { yPercent: 6, ease: "none", duration: 1 },
            0,
          );
        });

        mm.add("(max-width:900px)", () => {
          gsap.from(root.querySelectorAll(".card"), {
            y: 30,
            opacity: 0,
            stagger: 0.08,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: root.querySelector(".cards"),
              start: "top 85%",
            },
          });

          const proxy = { p: 0 };
          gsap.to(proxy, {
            p: 1,
            duration: 2,
            ease: "power2.out",
            onUpdate: () => setCounters(proxy.p),
            scrollTrigger: {
              trigger: root.querySelector(".cards"),
              start: "top 80%",
              once: true,
            },
          });

          gsap.fromTo(
            "#lh-tree",
            { yPercent: 40 },
            {
              yPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: root.querySelector(".stats"),
                start: "top bottom",
                end: "bottom bottom",
                scrub: true,
              },
            },
          );
        });

        mm.add("(min-width:761px)", () => {
          const panels = qsa(".panel");
          const bound: Array<[HTMLElement, string, EventListener]> = [];
          panels.forEach((panel) => {
            const activate = () => {
              panels.forEach((other) =>
                other.classList.toggle("is-active", other === panel),
              );
            };
            (
              [
                ["mouseenter", activate],
                ["focus", activate],
                ["click", activate],
              ] as Array<[string, EventListener]>
            ).forEach(([name, handler]) => {
              panel.addEventListener(name, handler);
              bound.push([panel, name, handler]);
            });
          });

          gsap.from(root.querySelectorAll(".panel-in"), {
            y: 120,
            opacity: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: root.querySelector(".loop"),
              start: "top 60%",
            },
          });

          gsap.to(root.querySelector(".loop-cloud"), {
            x: 60,
            ease: "none",
            scrollTrigger: {
              trigger: root.querySelector(".loop"),
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });

          return () => {
            bound.forEach(([el, name, handler]) =>
              el.removeEventListener(name, handler),
            );
          };
        });

        mm.add("(max-width:760px)", () => {
          qsa(".panel").forEach((panel) => {
            gsap.from(panel.children, {
              y: 40,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: { trigger: panel, start: "top 85%" },
            });
          });
        });

        /* CTA */
        gsap.fromTo(
          "#lh-cta-img",
          { yPercent: -12 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: root.querySelector(".cta"),
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
        gsap.from("#lh-cta-card", {
          y: 80,
          scale: 0.94,
          opacity: 0,
          filter: "blur(10px)",
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.querySelector(".cta"),
            start: "top 60%",
          },
        });

        /* footer mark */
        const dots = Array.from(
          root.querySelectorAll<SVGCircleElement>(".fdot"),
        );
        const ring = root.querySelector<SVGElement>("#lh-ring");
        const mark = root.querySelector<SVGPathElement>("#lh-mark");
        if (dots.length === 3 && ring && mark) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: root.querySelector("footer"),
                start: "top 92%",
              },
            })
            .to(dots, {
              y: -8,
              duration: 0.25,
              stagger: 0.08,
              yoyo: true,
              repeat: 3,
              ease: "sine.inOut",
            })
            .to(dots, {
              attr: { cx: 27, cy: 50 },
              duration: 0.45,
              ease: "power3.inOut",
            })
            .to([dots[1], dots[2]], { opacity: 0, duration: 0.1 })
            .to(
              mark,
              {
                attr: { "stroke-dashoffset": 0 },
                duration: 0.6,
                ease: "power3.out",
              },
              "-=.05",
            )
            .to(
              dots[0],
              { attr: { r: 5.5 }, duration: 0.6, ease: "back.out(3)" },
              "<",
            )
            .to(
              ring,
              {
                attr: { "stroke-dashoffset": 0 },
                duration: 0.9,
                ease: "power2.inOut",
              },
              "-=.3",
            );
        }

        ScrollTrigger.refresh();
        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener("load", onLoad);
        cleanups.push(() => window.removeEventListener("load", onLoad));
      };

      if (lenis) lenis.stop();
      const heroWords = root.querySelectorAll<HTMLElement>("#lhTitle .w");
      const nav = root.querySelector<HTMLElement>(".nav");
      gsap.set(heroWords, { opacity: 0, y: 24, filter: "blur(10px)" });
      gsap.set(nav, { opacity: 0, y: -16 });

      intro = gsap.timeline({
        delay: 0.25,
        onComplete: () => {
          document.body.classList.remove("intro");
          if (backdrop) backdrop.style.display = "none";
          gsap.set("#lh-app", { clearProps: "all" });
          if (lenis) lenis.start();
          startFlicker();
          setupScroll();
        },
      });

      intro
        .fromTo(
          "#lh-app",
          { scale: 0.9, borderRadius: 28 },
          { scale: 1, borderRadius: 0, duration: 1.4, ease: "expo.inOut" },
        )
        .to(nav, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=.5")
        .to(
          heroWords,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.07,
            ease: "power3.out",
          },
          "-=.7",
        )
        .fromTo(
          root.querySelector(".cloud-l"),
          { x: -120, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.6, ease: "power3.out" },
          0.4,
        )
        .fromTo(
          root.querySelector(".cloud-r"),
          { x: 120, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.6, ease: "power3.out" },
          0.4,
        )
        .from(
          "#lh-hero-glass .glass",
          {
            opacity: 0,
            scale: 0.6,
            duration: 0.6,
            stagger: { each: 0.05, from: "random" },
            ease: "back.out(2)",
          },
          "-=1",
        );
    };

    boot();

    return () => {
      disposed = true;
      document.body.classList.remove("intro");
      htmlEl.classList.remove("lh-landing");
      if (backdrop) backdrop.style.display = "";
      if (intro) intro.kill();
      if (flickerStart) flickerStart = null;
      if (mm) mm.revert();
      cleanups.forEach((fn) => fn());
      if (ticker) {
        import("gsap")
          .then((mod) => {
            const g = (mod as any).gsap ?? (mod as any).default;
            g?.ticker.remove(ticker);
          })
          .catch(() => {});
      }
      if (lenis) {
        try {
          lenis.destroy();
        } catch {
          /* ignore */
        }
        lenis = null;
      }
    };
  }, []);

  return (
    <div id="lh-root" ref={rootRef}>
      <div className="backdrop" aria-hidden="true" />

      <div id="lh-app">
        {/* ---------------- hero ---------------- */}
        <section className="hero" id="lh-hero">
          <nav className="nav" aria-label="Main">
            <a href="#lh-hero" className="brand" aria-label="Luma home">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>
                luma<span className="dot">.</span>
              </span>
            </a>
            <div className="nav-links">
              <a href="#lh-hero">Discover</a>
              <a href="#lh-stats">What&apos;s on</a>
              <a href="#lh-loop">How it works</a>
            </div>
            <a className="btn" href="/events">
              Get tickets
            </a>
          </nav>

          <div className="cloud cloud-l" data-par="-60" aria-hidden="true">
            <img className="drift-a" src={CLOUD_A} alt="" />
          </div>
          <div className="cloud cloud-r" data-par="-90" aria-hidden="true">
            <img className="drift-b" src={CLOUD_B} alt="" />
          </div>

          <h1 id="lhTitle" className="split">
            Live, in
            <br />
            <em>real life.</em>
          </h1>

          <div className="hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-poster"
              src={HERO_POSTER}
              alt=""
              aria-hidden="true"
            />
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={HERO_POSTER}
            >
              <source src={HERO_VIDEO} type="video/mp4" />
            </video>
          </div>

          <div className="hero-glass" id="lh-hero-glass" aria-hidden="true" />
        </section>

        {/* ---------------- stats ---------------- */}
        <section className="stats" id="lh-stats">
          <div className="sq-field" data-count="22" aria-hidden="true" />

          <div className="tree-wrap" aria-hidden="true">
            <img className="tree" id="lh-tree" src={TREE} alt="" />
          </div>

          <div className="stats-inner">
            <span className="pill reveal">What&apos;s on right now</span>
            <h2 className="h2 split">
              {liveCount} live {liveCount === 1 ? "event" : "events"},
              <br />
              {seatsOpen.toLocaleString("en-IN")} seats open.
            </h2>

            <div className="cards">
              {cards.map((card) => (
                <div className="card" key={card.label}>
                  <span>{card.label}</span>
                  <b
                    data-to={card.value}
                    data-suf={card.suffix}
                    data-dec="0"
                  >
                    0{card.suffix}
                  </b>
                </div>
              ))}
            </div>
            <div className="cards-shadow" aria-hidden="true" />

            <div className="logos-wrap">
              <div className="band" aria-hidden="true" />
              <div className="logos">
                {venues.map((venue) => (
                  <span className="logo-item" key={venue}>
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1 0 4 2 2 0 0 1-2 2H6a2 2 0 0 1-2-2 2 2 0 0 0 0-4 2 2 0 0 1 0-4Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M14 6v12"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeDasharray="2 3"
                      />
                    </svg>
                    {venue}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- how it works ---------------- */}
        <section className="loop" id="lh-loop">
          <div className="loop-cloud" data-par="-50" aria-hidden="true">
            <img className="drift-a" src={CLOUD_A} alt="" />
            <span
              className="glass"
              style={{ left: "6%", top: "30%", width: "15%", aspectRatio: "1" }}
            />
            <span
              className="glass"
              style={{ left: "23%", top: "58%", width: "13%", aspectRatio: "1" }}
            />
            <span
              className="glass"
              style={{ left: "38%", top: "24%", width: "13%", aspectRatio: "1" }}
            />
          </div>

          <div className="loop-head">
            <span className="pill reveal">How it works</span>
            <h2 className="h2 split">
              Three steps from
              <br />
              search to showtime.
            </h2>
          </div>

          <div className="track" id="lh-track">
            {STEPS.map((step, index) => (
              <div
                className={`panel${index === 0 ? " is-active" : ""}`}
                tabIndex={0}
                key={step.title}
                aria-label={`Step ${index + 1}: ${step.title}`}
              >
                <div className="panel-in">
                  <span className="num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div className="step">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="mini-cloud" src={step.cloud} alt="" aria-hidden="true" />
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- cta ---------------- */}
        <section className="cta" id="lh-cta">
          <div className="sq-field" data-count="16" aria-hidden="true" />

          <div className="cta-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img id="lh-cta-img" src={NIGHT} alt="Moonlit valley at night" />
          </div>

          <div className="petals" id="lh-petals" aria-hidden="true" />

          <div className="cta-card" id="lh-cta-card">
            <span className="pill">Get started</span>
            <h2 className="h2 split">
              Every great night
              <br />
              starts with a ticket.
            </h2>
            <p className="reveal">
              Create a free account, book in a few taps and keep every ticket in
              one place.
            </p>
            <div className="cta-actions">
              <a className="btn reveal" href="/register">
                Get tickets
              </a>
              <a className="btn btn-ghost reveal" href="/events">
                Browse events
              </a>
            </div>
          </div>
        </section>

        {/* ---------------- footer ---------------- */}
        <footer id="lh-footer">
          <a className="f-logo" href="#lh-hero" aria-label="Luma home">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle
                id="lh-ring"
                cx="40"
                cy="40"
                r="37"
                fill="none"
                stroke="#111"
                strokeWidth="2.4"
                strokeDasharray="233"
                strokeDashoffset="233"
                transform="rotate(-90 40 40)"
              />
              <circle className="fdot" cx="22" cy="40" r="4.5" fill="#111" />
              <circle className="fdot" cx="40" cy="40" r="4.5" fill="#111" />
              <circle className="fdot" cx="58" cy="40" r="4.5" fill="#111" />
              <path
                id="lh-mark"
                d="M40 20V60M20 40H60"
                fill="none"
                stroke="#111"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="80"
                strokeDashoffset="80"
              />
            </svg>
          </a>

          <nav className="f-links" aria-label="Footer">
            <a href="/events">All events</a>
            <a href="/bookings">My bookings</a>
            <a href="/admin">Organiser console</a>
            <a href="/login">Sign in</a>
          </nav>

          <div className="f-cta">
            <a href="/register">Create account</a>
            <a href="/admin/login">For organisers</a>
          </div>

          <p className="f-copy">
            © {new Date().getFullYear()} Luma Live. Built for the love of showing
            up.
          </p>
        </footer>
      </div>
    </div>
  );
}
