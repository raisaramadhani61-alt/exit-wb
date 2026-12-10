import { useEffect, type RefObject } from "react";

/** Client-side motion from the approved landing HTML: reveal, nav state, active links, particles, spotlight, privacy TOC. */
export function useLandingEffects(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const mob = innerWidth < 768;
    const cleanups: Array<() => void> = [];

    const pts = (id: string, n: number) => {
      const h = el.querySelector<HTMLElement>(`#${id}`);
      if (!h || mob || rm) return;
      for (let i = 0; i < n; i++) {
        const p = document.createElement("i");
        p.className = "pt";
        p.style.left = Math.random() * 100 + "%";
        p.style.top = 30 + Math.random() * 70 + "%";
        p.style.animationDuration = 9 + Math.random() * 10 + "s";
        p.style.animationDelay = -Math.random() * 10 + "s";
        h.appendChild(p);
      }
      cleanups.push(() => (h.innerHTML = ""));
    };
    pts("pts", 22);
    pts("pts2", 8);

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    $(".rv").forEach((x) => io.observe(x));

    const nv = el.querySelector<HTMLElement>("#nv");
    const sc = () => nv?.classList.toggle("s", scrollY > 30);
    sc();
    addEventListener("scroll", sc, { passive: true });
    cleanups.push(() => removeEventListener("scroll", sc));

    const lk = $("#lk a");
    const so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            lk.forEach((a) =>
              a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id),
            );
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    $("section[id]").forEach((s) => so.observe(s));

    $(".fc").forEach((c) => {
      const mv = (e: MouseEvent) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      };
      c.addEventListener("mousemove", mv);
      cleanups.push(() => c.removeEventListener("mousemove", mv));
    });

    const tl = $("#toc a");
    const pc = $(".pc");
    const po = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            pc.forEach((c) => c.classList.toggle("on", c === e.target));
            tl.forEach((a) =>
              a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id),
            );
          }
        }),
      { rootMargin: "-40% 0px -45% 0px" },
    );
    pc.forEach((c) => po.observe(c));

    return () => {
      io.disconnect();
      so.disconnect();
      po.disconnect();
      cleanups.forEach((f) => f());
    };
  }, [root]);
}
