"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Particle = {
  left: string;
  size: string;
  duration: string;
  delay: string;
};

const SC: [number, number, number][] = [
  [-50, 90, -5],
  [0, 110, 4],
  [50, 90, -4],
  [-50, 120, 5],
  [0, 140, -4],
  [50, 120, 4],
];

const ADVANTAGES = [
  {
    num: "01",
    title: "One partner, not ten vendors",
    desc: "Registration, technology, branding, digital marketing, sales and finance under one roof, with one team accountable for the outcome.",
    icon: <path d="M4 15 16 5l12 10M8 13v14h16V13M13 27v-7h6v7" />,
  },
  {
    num: "02",
    title: "Strategy before execution",
    desc: "We begin with your business problem, then choose the right tool, channel or technology.",
    icon: (
      <>
        <circle cx="16" cy="16" r="11" />
        <path d="m20.5 11.5-3 6-6 3 3-6z" />
      </>
    ),
  },
  {
    num: "03",
    title: "A connected journey",
    desc: "Each solution hands over to the next: setup, compliance, systems, brand, growth.",
    icon: (
      <path d="M13 19a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-1.5 1.5M19 13a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l1.5-1.5" />
    ),
  },
  {
    num: "04",
    title: "Measured outcomes",
    desc: "We track leads, conversions, CAC, ROAS and revenue, not likes and impressions alone.",
    icon: <path d="M5 27V5M5 27h22M10 21l5-6 4 4 7-9" />,
  },
  {
    num: "05",
    title: "Built for every stage",
    desc: "Startups, growing businesses and established companies, each starting where they are.",
    icon: (
      <>
        <path d="M4 27h7v-6h7v-6h7V9" />
        <path d="M21 5h6v6" />
      </>
    ),
  },
  {
    num: "06",
    title: "Clear, agreed scope",
    desc: "Deliverables and success metrics are agreed upfront, with no unrealistic promises.",
    icon: (
      <>
        <rect x="7" y="5" width="18" height="23" rx="3" />
        <path d="M12 5V3h8v2M12 17l3 3 5-6" />
      </>
    ),
  },
];

function clamp01(x: number) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function JourneyAdvantages() {
  const wkRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);
  const dawnRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLSpanElement>(null);
  const sunRef = useRef<HTMLSpanElement>(null);
  const pbRef = useRef<SVGPathElement>(null);
  const pfRef = useRef<SVGPathElement>(null);
  const stnRef = useRef<HTMLOListElement>(null);
  const cdsRef = useRef<HTMLDivElement>(null);

  const [particles, setParticles] = useState<Particle[]>([]);

  // Generate rising ember particles on client only when reduced motion is off
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setParticles([]);
      return;
    }
    const items: Particle[] = [];
    for (let i = 0; i < 16; i++) {
      const sz = 6 + Math.random() * 16;
      items.push({
        left: `${(Math.random() * 100).toFixed(1)}%`,
        size: `${sz.toFixed(0)}px`,
        duration: `${(9 + Math.random() * 10).toFixed(1)}s`,
        delay: `-${(Math.random() * 14).toFixed(1)}s`,
      });
    }
    setParticles(items);
  }, []);

  useEffect(() => {
    const wk = wkRef.current;
    const stage = stageRef.current;
    const B = bRef.current;
    const dawn = dawnRef.current;
    const orb = orbRef.current;
    const sun = sunRef.current;
    const pb = pbRef.current;
    const pf = pfRef.current;
    const stn = stnRef.current;
    const cdsWrap = cdsRef.current;
    if (!wk || !stage || !B || !dawn || !orb || !sun || !pb || !pf || !stn || !cdsWrap) return;

    const sts = Array.from(stn.querySelectorAll<HTMLLIElement>(".st"));
    const cds = Array.from(cdsWrap.querySelectorAll<HTMLElement>(".cd"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width:860px)");

    let tk = 0;
    let L = 0;
    let nl: number[] = [];
    const ctr = { x: 0, y: 0 };
    let R = 0;

    const build = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const pts: [number, number][] = [];
      pts.push([W * 0.0, H * 0.7]);
      for (let i = 0; i < 5; i++) {
        pts.push([W * (0.075 + i * 0.185), H * (0.6 - 0.075 * i)]);
      }
      const sx = W * 0.94;
      const sy = H * 0.13;
      pts.push([sx, sy]);

      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[Math.max(0, k - 1)];
        const p1 = pts[k];
        const p2 = pts[k + 1];
        const p3 = pts[Math.min(pts.length - 1, k + 2)];
        d +=
          ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)},` +
          `${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)},` +
          `${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      pb.setAttribute("d", d);
      pf.setAttribute("d", d);
      L = pf.getTotalLength();
      pf.style.strokeDasharray = String(L);

      nl = [];
      for (let n = 1; n <= 5; n++) {
        let best = 0;
        let bd = 1e9;
        for (let s = 0; s <= L; s += 2) {
          const q = pf.getPointAtLength(s);
          const dd = Math.hypot(q.x - pts[n][0], q.y - pts[n][1]);
          if (dd < bd) {
            bd = dd;
            best = s;
          }
        }
        nl.push(best);
      }

      sts.forEach((el, i) => {
        el.style.left = `${pts[i + 1][0] - 24}px`;
        el.style.top = `${pts[i + 1][1] - 24}px`;
      });

      sun.style.left = `${sx}px`;
      sun.style.top = `${sy}px`;
      ctr.x = sx;
      ctr.y = sy;
      R = Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy)) + 60;
      dawn.style.background = `radial-gradient(circle at ${sx}px ${sy}px,rgba(255,243,220,.95) 0,rgba(255,176,102,.85) 16%,rgba(255,106,19,.55) 38%,rgba(255,106,19,0) 70%)`;
    };

    const apply = (p: number) => {
      const s = clamp01((p - 0.03) / 0.38) * L;
      const q = pf.getPointAtLength(s);
      orb.style.transform = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0)`;
      orb.style.opacity = String(p > 0.41 ? Math.max(0, 1 - (p - 0.41) / 0.03) : 1);
      pf.style.strokeDashoffset = (L - s).toFixed(1);
      sts.forEach((el, i) => el.classList.toggle("on", s >= nl[i] - 3));
      sun.classList.toggle("hot", p >= 0.4);

      const a = easeOutCubic(clamp01((p - 0.42) / 0.18));
      const b = 1;
      dawn.style.clipPath = `circle(${(a * R).toFixed(1)}px at ${ctr.x.toFixed(1)}px ${ctr.y.toFixed(1)}px)`;
      B.style.opacity = easeOutCubic(clamp01((p - 0.54) / 0.1)).toFixed(3);
      B.style.clipPath = `circle(${(b * R).toFixed(1)}px at ${ctr.x.toFixed(1)}px ${ctr.y.toFixed(1)}px)`;

      const hs = B.querySelectorAll<HTMLElement>(".eb,h2,.lead");
      const t = easeOutCubic(clamp01((p - 0.6) / 0.1));
      hs.forEach((el) => {
        el.style.opacity = String(t);
        el.style.transform = `translate3d(0,${((1 - t) * 22).toFixed(1)}px,0)`;
      });

      cds.forEach((c, i) => {
        const u = easeOutCubic(clamp01((p - 0.63 - i * 0.035) / 0.1));
        const z = SC[i];
        c.style.opacity = u.toFixed(3);
        c.style.transform = `translate3d(${((1 - u) * z[0]).toFixed(1)}px,${((1 - u) * z[1]).toFixed(1)}px,0) rotate(${((1 - u) * z[2]).toFixed(2)}deg) scale(${(0.8 + 0.2 * u).toFixed(3)})`;
      });
    };

    const mode = () => {
      const st = reduce || small.matches;
      wk.classList.toggle("static", st);
      return st;
    };

    const upd = () => {
      tk = 0;
      if (mode()) return;
      const r = wk.getBoundingClientRect();
      const span = wk.offsetHeight - window.innerHeight;
      if (span <= 0) return;
      apply(clamp01(-r.top / span));
    };

    const req = () => {
      if (!tk) tk = window.requestAnimationFrame(upd);
    };

    const reset = () => {
      [orb, sun, dawn, B, pf].forEach((el) => el.removeAttribute("style"));
      sts.forEach((el) => el.removeAttribute("style"));
      cds.forEach((el) => el.removeAttribute("style"));
      B.querySelectorAll<HTMLElement>(".eb,h2,.lead").forEach((el) => el.removeAttribute("style"));
    };

    const init = () => {
      if (mode()) {
        reset();
        return;
      }
      build();
      upd();
    };

    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", init);
    small.addEventListener?.("change", init);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init);
    }
    init();

    return () => {
      if (tk) window.cancelAnimationFrame(tk);
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", init);
      small.removeEventListener?.("change", init);
    };
  }, []);

  return (
    <section className="wk" id="wk" aria-labelledby="how-h" ref={wkRef}>
      <div className="wk-s" id="wk-s" ref={stageRef}>
        <div className="A" id="A">
          <header className="hd">
            <div className="eb">How SLATOUT works</div>
            <h2 id="how-h">
              Every service, one clear way of <em>working</em>
            </h2>
            <p>
              One transparent five-step process behind all ten SLATOUT business services &mdash;
              from company registration and websites to digital marketing and Virtual CFO &mdash; so
              you always know what happens next.
            </p>
          </header>

          <svg className="rt" id="rt" aria-hidden="true">
            <defs>
              <linearGradient id="wk-gr" x1="0" x2="1">
                <stop offset="0" stopColor="#FF6A13" />
                <stop offset="1" stopColor="#FFB27A" />
              </linearGradient>
            </defs>
            <path className="b" id="pb" ref={pbRef} />
            <path className="f" id="pf" ref={pfRef} />
          </svg>

          <ol className="stn" id="stn" ref={stnRef}>
            <li className="st">
              <span className="nb">1</span>
              <h3>Tell us where you are</h3>
              <p>
                Share your business stage &mdash; startup, SME or scaling company &mdash; and what
                you need. The enquiry takes a minute and commits you to nothing.
              </p>
            </li>
            <li className="st">
              <span className="nb">2</span>
              <h3>We suggest a starting point</h3>
              <p>
                We recommend which service to begin with, such as{" "}
                <Link href="/services/business-setup-registration/">business registration</Link> or{" "}
                <Link href="/services/technology-ai-solutions/">a custom website</Link>, and what can
                wait, based on your situation.
              </p>
            </li>
            <li className="st">
              <span className="nb">3</span>
              <h3>Scope is agreed up front</h3>
              <p>
                Deliverables, responsibilities and reporting are agreed before work starts, so you
                know exactly what you are getting.
              </p>
            </li>
            <li className="st">
              <span className="nb">4</span>
              <h3>We build and run it</h3>
              <p>
                The relevant SLATOUT service team plans and executes the work, following its own
                step-by-step approach.
              </p>
            </li>
            <li className="st">
              <span className="nb">5</span>
              <h3>You add the next layer</h3>
              <p>
                When you are ready, add the next service, from{" "}
                <Link href="/services/digital-marketing/">digital marketing</Link> and{" "}
                <Link href="/services/ecommerce-marketplace-growth/">e-commerce growth</Link> to{" "}
                <Link href="/services/finance-tax-compliance/">Virtual CFO support</Link>. They are
                designed to connect.
              </p>
            </li>
          </ol>

          <span className="sun" id="sun" aria-hidden="true" ref={sunRef} />
          <span className="orb" id="orb" aria-hidden="true" ref={orbRef} />
          <div className="hint" aria-hidden="true">
            Scroll
          </div>
        </div>

        <div className="dawn" id="dawn" aria-hidden="true" ref={dawnRef} />

        <div className="B" id="B" ref={bRef}>
          {particles.map((p, idx) => (
            <i
              key={idx}
              className="pt"
              aria-hidden="true"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            />
          ))}
          <div className="eb">The advantages</div>
          <h2 id="why-h">
            Why startups, SMEs and scaling companies choose <em>SLATOUT</em>
          </h2>
          <p className="lead">
            India&rsquo;s all-in-one business solutions partner: one accountable team instead of
            multiple disconnected agencies. <Link href="/services/">Explore all ten services</Link>.
          </p>
          <div className="cds" id="cds" ref={cdsRef}>
            {ADVANTAGES.map((item) => (
              <article
                className="cd"
                key={item.num}
                onPointerMove={(e) => {
                  const el = e.currentTarget;
                  const r = el.getBoundingClientRect();
                  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
                  el.style.setProperty("--my", `${e.clientY - r.top}px`);
                }}
              >
                <div className="t">
                  <b>{item.num}</b>
                  <svg viewBox="0 0 32 32" aria-hidden="true">
                    {item.icon}
                  </svg>
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

