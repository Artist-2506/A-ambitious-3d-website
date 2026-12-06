(() => {
  "use strict";

  const body = document.body;
  const nav = document.querySelector(".nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const menuPanel = document.querySelector(".menu-panel");
  const cursor = document.querySelector(".cursor");

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (cursor && finePointer.matches) {
    cursor.style.setProperty("position", "fixed", "important");
    cursor.style.setProperty("display", "grid", "important");
    cursor.style.setProperty("width", "52px", "important");
    cursor.style.setProperty("height", "52px", "important");
    cursor.style.setProperty("border", "2px solid #171711", "important");
    cursor.style.setProperty("background", "#d7ff43", "important");
    cursor.style.setProperty("box-shadow", "0 0 0 3px rgba(241,239,231,.92)", "important");
    cursor.style.setProperty("transform", "translate(-50%, -50%)", "important");
    cursor.style.setProperty("z-index", "1000", "important");
    cursor.style.setProperty("pointer-events", "none", "important");
    cursor.style.setProperty("border-radius", "999px", "important");
    body.style.setProperty("cursor", "none", "important");

    window.addEventListener("mousemove", event => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    }, { passive: true });

    document.querySelectorAll(".project, .round-link, .contact-link").forEach(item => {
      item.addEventListener("mouseenter", () => cursor.classList.add("active"));
      item.addEventListener("mouseleave", () => cursor.classList.remove("active"));
    });
  }

  const themeToggle = document.querySelector(".theme-toggle");
  if (localStorage.getItem("aether-theme") === "light") body.classList.add("light-theme");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isLight = body.classList.toggle("light-theme");
      themeToggle.setAttribute("aria-pressed", String(isLight));
      localStorage.setItem("aether-theme", isLight ? "light" : "dark");
    });
  }

  window.addEventListener("scroll", () => nav?.classList.toggle("scrolled", window.scrollY > 40), { passive: true });

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuPanel?.setAttribute("aria-hidden", String(isOpen));
    menuPanel?.classList.toggle("open", !isOpen);
    body.classList.toggle("menu-open", !isOpen);
  });

  document.querySelectorAll(".menu-panel a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle?.setAttribute("aria-expanded", "false");
      menuPanel?.setAttribute("aria-hidden", "true");
      menuPanel?.classList.remove("open");
      body.classList.remove("menu-open");
    });
  });

  let horizontalTween = null; // shared with the kinetic typography below

  if (window.gsap && window.ScrollTrigger && window.innerWidth > 900) {
    gsap.registerPlugin(ScrollTrigger);

    const track = document.querySelector(".horizontal-track");
    const section = document.querySelector(".horizontal-section");

    if (track && section) {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      horizontalTween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      });

      window.addEventListener("resize", () => ScrollTrigger.refresh());
    }
  }

  const door = document.querySelector(".door");
  door?.addEventListener("click", () => {
    if (door.classList.contains("open")) return;

    door.classList.add("open");
    door.setAttribute("aria-expanded", "true");

    window.setTimeout(() => {
      const studio = document.querySelector("#studio");
      studio?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    }, 650);

    window.setTimeout(() => {
      door.classList.remove("open");
      door.setAttribute("aria-expanded", "false");
    }, 2200);
  });

  const createSiteRipple = (clientX, clientY) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ripple = document.createElement("span");
    ripple.className = "site-ripple";
    ripple.style.left = `${clientX}px`;
    ripple.style.top = `${clientY}px`;
    document.body.appendChild(ripple);

    // the rings are pseudo-elements; remove only when the parent's own animation ends
    ripple.addEventListener("animationend", (event) => {
      if (!event.pseudoElement) ripple.remove();
    });

    if (cursor) {
      cursor.classList.remove("click-ripple");
      void cursor.offsetWidth;
      cursor.classList.add("click-ripple");
      window.setTimeout(() => cursor.classList.remove("click-ripple"), 450);
    }
  };

  window.addEventListener("pointerdown", event => {
    createSiteRipple(event.clientX, event.clientY);
  }, { passive: true });

  /* ---------- Morphing particles (Three.js r186) ---------- */
  const initMorphParticles = async () => {
    const canvas = document.querySelector("#orb-canvas");
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js");

    const COUNT = window.innerWidth > 900 ? 9000 : 3500;
    const HOLD = 3.5;   // seconds a shape stays
    const MORPH = 1.8;  // seconds a morph takes

    // Particles are the hero "sculpture" behind the door.
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 8;

    // Each shape returns one [x, y, z] point. All shapes use the same particle count.
    const TAU = Math.PI * 2;
    const shapes = [
      (i) => { // sphere (Fibonacci distribution)
        const y = 1 - (i / (COUNT - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        return [Math.cos(a) * r * 2.2, y * 2.2, Math.sin(a) * r * 2.2];
      },
      () => { // torus
        const u = Math.random() * TAU;
        const v = Math.random() * TAU;
        const r = 1.8 + 0.6 * Math.cos(v);
        return [r * Math.cos(u), r * Math.sin(u), 0.6 * Math.sin(v)];
      },
      () => { // cube surface
        const p = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1];
        p[Math.floor(Math.random() * 3)] = Math.random() < 0.5 ? -1 : 1;
        return p.map((n) => n * 1.7);
      },
      (i) => { // double helix
        const t = i / COUNT;
        const a = t * TAU * 4 + (i % 2) * Math.PI;
        const j = () => (Math.random() - 0.5) * 0.18;
        return [Math.cos(a) * 1.3 + j(), (t - 0.5) * 5 + j(), Math.sin(a) * 1.3 + j()];
      }
    ];

    const targets = shapes.map((shape) => {
      const data = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) data.set(shape(i), i * 3);
      return new THREE.BufferAttribute(data, 3);
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", targets[0].clone());
    geometry.setAttribute("target", targets[1].clone());
    const seeds = new Float32Array(COUNT).map(() => Math.random());
    geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uPointer: { value: new THREE.Vector2(10, 10) },
      uAspect: { value: camera.aspect },
      uColor: { value: new THREE.Color() },
      uRipple: { value: new THREE.Vector2() },
      uRippleAge: { value: 10 } // seconds since the last click; large means idle
    };

    // The morph runs on the GPU: mix "position" into "target" with a per-particle delay.
    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec3 target;
        attribute float seed;
        uniform float uTime;
        uniform float uProgress;
        uniform float uPixelRatio;
        uniform float uAspect;
        uniform vec2 uPointer;
        uniform vec2 uRipple;
        uniform float uRippleAge;
        varying float vAlpha;

        void main() {
          float p = smoothstep(0.0, 1.0, clamp(uProgress * 1.4 - seed * 0.4, 0.0, 1.0));
          vec3 pos = mix(position, target, p);

          // scatter outward mid-morph, plus a gentle idle drift
          float burst = sin(p * 3.14159265);
          vec3 wave = vec3(
            sin(uTime * 1.3 + seed * 40.0),
            cos(uTime * 1.1 + seed * 70.0),
            sin(uTime * 0.9 + seed * 90.0)
          );
          pos += wave * (0.035 + burst * 0.55);

          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;

          // push particles away from the mouse (screen space)
          vec2 ndc = gl_Position.xy / gl_Position.w;
          vec2 d = (ndc - uPointer) * vec2(uAspect, 1.0);
          float force = smoothstep(0.35, 0.0, length(d));
          gl_Position.xy += normalize(d + 0.0001) / vec2(uAspect, 1.0) * force * 0.12 * gl_Position.w;

          // click ripple: an expanding ring that pushes and enlarges particles
          vec2 r = (ndc - uRipple) * vec2(uAspect, 1.0);
          float offset = (length(r) - uRippleAge * 1.5) * 8.0;
          float ring = exp(-offset * offset) * max(1.0 - uRippleAge / 1.4, 0.0);
          gl_Position.xy += normalize(r + 0.0001) / vec2(uAspect, 1.0) * ring * 0.16 * gl_Position.w;

          gl_PointSize = (1.5 + seed * 2.0) * (1.0 + ring * 1.8) * uPixelRatio * (8.0 / -mv.z);
          vAlpha = 0.35 + seed * 0.55;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;

        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, smoothstep(0.5, 0.2, d) * vAlpha);
          #include <colorspace_fragment>
        }
      `
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Lime on dark theme, ink on light theme.
    const syncColor = () => uniforms.uColor.value.set(body.classList.contains("light-theme") ? "#171711" : "#d7ff43");
    syncColor();
    new MutationObserver(syncColor).observe(body, { attributes: true, attributeFilter: ["class"] });

    let current = 0;
    let elapsed = 0;
    let morphing = false;

    const startMorph = () => {
      if (morphing) return;
      const next = (current + 1) % targets.length;
      geometry.attributes.target.copyArray(targets[next].array).needsUpdate = true;
      morphing = true;
      elapsed = 0;
    };

    const finishMorph = () => {
      current = (current + 1) % targets.length;
      geometry.attributes.position.copyArray(targets[current].array).needsUpdate = true;
      uniforms.uProgress.value = 0;
      morphing = false;
      elapsed = 0;
    };

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      uniforms.uPointer.value.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      );
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => uniforms.uPointer.value.set(10, 10));

    canvas.closest(".hero-art")?.addEventListener("pointerdown", (event) => {
      const box = canvas.getBoundingClientRect();
      uniforms.uRipple.value.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      );
      uniforms.uRippleAge.value = 0;
    });

    // Clicking anywhere in the art area (including the door) triggers the next shape.
    canvas.closest(".hero-art")?.addEventListener("click", startMorph);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      renderer.setSize(width, height, false); // CSS controls the display size
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = camera.aspect;
      points.scale.setScalar(Math.min(1.3, camera.aspect * 1.45));
      renderer.render(scene, camera);
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

    if (reduced) {
      // one still frame, redrawn when the theme changes
      new MutationObserver(() => renderer.render(scene, camera))
        .observe(body, { attributes: true, attributeFilter: ["class"] });
      return;
    }

    const timer = new THREE.Timer();
    timer.connect(document);

    const frame = () => {
      timer.update();
      const delta = timer.getDelta();
      elapsed += delta;
      uniforms.uRippleAge.value += delta;
      uniforms.uTime.value = timer.getElapsed();
      points.rotation.y += delta * 0.25;

      if (morphing) {
        uniforms.uProgress.value = Math.min(elapsed / MORPH, 1);
        if (elapsed >= MORPH) finishMorph();
      } else if (elapsed >= HOLD) {
        startMorph();
      }

      renderer.render(scene, camera);
    };

    // Only animate while the hero art is on screen.
    new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
    }).observe(canvas);
  };

  initMorphParticles().catch((error) => console.warn("Morph particles disabled:", error));

  /* ---------- Kinetic typography (GSAP + SplitText) ---------- */
  // Resolves when the preloader starts leaving, so the hero intro is actually seen.
  const preloaderDone = () => new Promise((resolve) => {
    const preloader = document.querySelector(".preloader");
    if (!preloader || preloader.classList.contains("done")) return resolve();
    new MutationObserver((_, observer) => {
      if (!preloader.classList.contains("done")) return;
      observer.disconnect();
      resolve();
    }).observe(preloader, { attributes: true, attributeFilter: ["class"] });
    window.setTimeout(resolve, 2500); // safety net
  });

  const initKineticType = async () => {
    if (!window.gsap || !window.ScrollTrigger || !window.SplitText) return;
    await Promise.all([document.fonts.ready, preloaderDone()]);

    gsap.registerPlugin(ScrollTrigger, SplitText);

    const HERO = ".hero-title";
    const TITLES = ".manifesto h2, .contact h2, .project-meta h3, .service-list h3, .feature-story h3";
    const LEAN = ".manifesto h2, .contact h2"; // only titles without CSS hover transforms
    const pick = (selector) => gsap.utils.toArray(selector);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanups = [];
      const splits = [];

      // Extra room so masks do not clip descenders or italics (your line-height is tight).
      const padMasks = (masks) => gsap.set(masks, { padding: "0.18em", margin: "-0.18em" });

      // 1. Hero: characters flip up one by one, then jump when hovered.
      pick(HERO).forEach((el) => {
        splits.push(SplitText.create(el, {
          type: "words,chars",
          mask: "words",
          autoSplit: true,
          onSplit(self) {
            padMasks(self.masks);

            self.chars.forEach((char) => {
              char.addEventListener("pointerenter", () => {
                if (gsap.isTweening(char)) return;
                gsap.timeline()
                  .to(char, { yPercent: -22, rotation: gsap.utils.random(-12, 12), duration: 0.18, ease: "power2.out" })
                  .to(char, { yPercent: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" });
              });
            });

            return gsap.from(self.chars, {
              yPercent: 150,
              rotationX: -90,
              rotation: 8,
              transformOrigin: "50% 100%",
              duration: 1,
              ease: "back.out(1.6)",
              stagger: 0.035,
              delay: 0.35,
              // let hovered letters travel outside the mask once the intro is done
              onComplete: () => gsap.set(self.masks, { overflow: "visible" })
            });
          }
        }));
      });

      // 2. Section titles: words slide up out of a mask, tied to scroll.
      pick(TITLES).forEach((el) => {
        const inTrack = horizontalTween && el.closest(".horizontal-track");
        const sideways = inTrack && el.getBoundingClientRect().left > window.innerWidth;

        splits.push(SplitText.create(el, {
          type: "words",
          mask: "words",
          autoSplit: true,
          onSplit(self) {
            padMasks(self.masks);

            let scrollTrigger = { trigger: el, start: "clamp(top 92%)", end: "clamp(top 65%)", scrub: 0.6 };
            if (sideways) {
              scrollTrigger = { trigger: el, containerAnimation: horizontalTween, start: "left 95%", end: "left 60%", scrub: true };
            } else if (inTrack) {
              // card titles sit low in the pinned section, so finish early
              scrollTrigger = { trigger: el, start: "top bottom", end: "top 85%", scrub: 0.6 };
            }

            return gsap.from(self.words, { yPercent: 150, rotation: 6, ease: "power3.out", stagger: 0.08, scrollTrigger });
          }
        }));
      });

      // 3. Velocity skew: headings lean while scrolling fast, then settle.
      const headings = [...pick(HERO), ...pick(LEAN)];
      if (headings.length) {
        const setters = headings.map((el) => gsap.quickTo(el, "skewX", { duration: 0.4, ease: "power3.out" }));
        const clamp = gsap.utils.clamp(-14, 14);
        const lean = (value) => setters.forEach((set) => set(value));
        const settle = () => lean(0);

        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => lean(clamp(self.getVelocity() / -180))
        });
        ScrollTrigger.addEventListener("scrollEnd", settle);
        cleanups.push(() => ScrollTrigger.removeEventListener("scrollEnd", settle));
      }

      ScrollTrigger.refresh();

      return () => {
        cleanups.forEach((fn) => fn());
        splits.forEach((split) => split.revert());
      };
    });
  };

  initKineticType().catch((error) => console.warn("Kinetic typography disabled:", error));

  /* ---------- Image trail (GSAP) ---------- */
  const initImageTrail = () => {
    if (!window.gsap) return;

    // Small built-in artworks. Replace with your own files, e.g. ["images/one.jpg", "images/two.jpg"].
    const art = (background, shapes) => "data:image/svg+xml," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260"><rect width="200" height="260" fill="${background}"/>${shapes}</svg>`
    );
   const IMAGES = [
  "images/1.webp.webp",
  "images/2.webp.webp",
  "images/3.webp.webp",
  "images/4.webp.webp",
  "images/5.webp.webp"
];

    const ZONES = ".horizontal-section, .contact"; // sections that show the trail
    const GAP = 90;                     // pixels the mouse travels between images
    const POOL = 10;                    // maximum images on screen

    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const items = Array.from({ length: POOL }, () => {
        const img = document.createElement("img");
        img.className = "story-trail";
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        body.appendChild(img);
        return img;
      });
      gsap.set(items, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

      let count = 0;
      let last = null;

      const spawn = (x, y, dx, dy) => {
        const img = items[count % POOL];
        img.src = IMAGES[count % IMAGES.length];
        count += 1;

        gsap.killTweensOf(img);
        gsap.timeline()
          .set(img, { x: x - dx * 0.5, y: y - dy * 0.5, zIndex: 90 + (count % POOL), autoAlpha: 1, scale: 0.4, rotation: gsap.utils.random(-14, 14) })
          .to(img, { x, y, scale: 1, duration: 0.5, ease: "power3.out" })
          .to(img, { y: y + 60, scale: 0.6, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, "+=0.15");
      };

      const move = (event) => {
        const { clientX: x, clientY: y } = event;
        if (!last) { last = { x, y }; return; }
        const dx = x - last.x;
        const dy = y - last.y;
        if (Math.hypot(dx, dy) < GAP) return;
        spawn(x, y, dx, dy);
        last = { x, y };
      };
      const reset = () => { last = null; };

      const zones = gsap.utils.toArray(ZONES);
      zones.forEach((zone) => {
        zone.addEventListener("pointermove", move, { passive: true });
        zone.addEventListener("pointerleave", reset);
      });

      return () => {
        zones.forEach((zone) => {
          zone.removeEventListener("pointermove", move);
          zone.removeEventListener("pointerleave", reset);
        });
        gsap.killTweensOf(items);
        items.forEach((img) => img.remove());
      };
    });
  };

  initImageTrail();
})();
