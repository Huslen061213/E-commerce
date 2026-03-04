"use client";

import { useEffect, useRef } from "react";

type CartItem = {
  name: string;
  cat: string;
  price: number;
  qty: number;
};

export default function Home() {
  const goToRef = useRef<(idx: number, instant?: boolean) => void>(() => {});
  const addToCartRef = useRef<(name: string, cat: string, price: number) => void>(() => {});
  const openCartRef = useRef<() => void>(() => {});
  const closeCartRef = useRef<() => void>(() => {});

  useEffect(() => {
    const byId = <T extends HTMLElement>(id: string): T | null =>
      document.getElementById(id) as T | null;

    const loader = byId<HTMLDivElement>("loader");
    const cur = byId<HTMLDivElement>("cur");
    const curR = byId<HTMLDivElement>("curR");
    const fp = byId<HTMLDivElement>("fp");
    const nav = byId<HTMLElement>("nav");
    const dots = byId<HTMLDivElement>("dots");
    const progCur = byId<HTMLDivElement>("progCur");
    const progTot = byId<HTMLDivElement>("progTot");
    const progFill = byId<HTMLDivElement>("progFill");
    const timerBar = byId<HTMLDivElement>("timerBar");
    const cPan = byId<HTMLDivElement>("cPan");
    const cBg = byId<HTMLDivElement>("cBg");
    const cBody = byId<HTMLDivElement>("cBody");
    const cTot = byId<HTMLElement>("cTot");
    const bdg = byId<HTMLDivElement>("bdg");
    const toast = byId<HTMLDivElement>("toast");

    if (
      !loader ||
      !cur ||
      !curR ||
      !fp ||
      !nav ||
      !dots ||
      !progCur ||
      !progTot ||
      !progFill ||
      !timerBar ||
      !cPan ||
      !cBg ||
      !cBody ||
      !cTot ||
      !bdg ||
      !toast
    ) {
      return;
    }

    const sections = Array.from(document.querySelectorAll<HTMLElement>(".fp-sec"));
    const hoverTargets = Array.from(
      document.querySelectorAll<HTMLElement>("a,button,.pc,.hc,.va,.ci"),
    );

    const TOTAL = 5;
    const AUTO_INTERVAL = 6000;
    let current = 0;
    let isAnimating = false;
    let autoTimer: ReturnType<typeof setInterval> | null = null;
    let timerAnim: number | null = null;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let loopId = 0;
    let lastWheel = 0;
    let touchY = 0;
    let touchLast = 0;
    let cart: CartItem[] = [];
    let loaderTimeout: ReturnType<typeof setTimeout> | null = null;
    let goToTimeout: ReturnType<typeof setTimeout> | null = null;
    let toastTimeout: ReturnType<typeof setTimeout> | null = null;

    const updateDots = (idx: number) => {
      document
        .querySelectorAll<HTMLElement>(".dot-btn")
        .forEach((b, i) => b.classList.toggle("active", i === idx));
    };

    const updateProgress = (idx: number) => {
      progCur.textContent = String(idx + 1).padStart(2, "0");
      progTot.textContent = String(TOTAL).padStart(2, "0");
      progFill.style.height = `${(idx / (TOTAL - 1)) * 100}%`;
    };

    const goTo = (idx: number, instant = false) => {
      if ((isAnimating && !instant) || idx < 0 || idx >= TOTAL) return;

      isAnimating = true;
      sections[current]?.classList.remove("active");
      current = idx;

      fp.style.transition = instant ? "none" : "transform 1s cubic-bezier(.77,0,.175,1)";
      fp.style.transform = `translateY(${-idx * 100}vh)`;

      sections[current]?.classList.add("active");
      updateDots(current);
      updateProgress(current);
      nav.classList.toggle("sc", idx > 0);

      if (goToTimeout) clearTimeout(goToTimeout);
      goToTimeout = setTimeout(
        () => {
          isAnimating = false;
        },
        instant ? 0 : 1050,
      );
    };

    const animateTimerBar = () => {
      if (timerAnim) cancelAnimationFrame(timerAnim);
      timerBar.style.transition = "none";
      timerBar.style.width = "0%";
      timerAnim = requestAnimationFrame(() => {
        timerAnim = requestAnimationFrame(() => {
          timerBar.style.transition = `width ${AUTO_INTERVAL}ms linear`;
          timerBar.style.width = "100%";
        });
      });
    };

    const startAutoTimer = () => {
      if (autoTimer) clearInterval(autoTimer);
      animateTimerBar();
      autoTimer = setInterval(() => {
        const next = (current + 1) % TOTAL;
        goTo(next);
        animateTimerBar();
      }, AUTO_INTERVAL);
    };

    const resetAutoTimer = () => {
      startAutoTimer();
    };

    const buildDots = () => {
      dots.innerHTML = "";
      for (let i = 0; i < TOTAL; i += 1) {
        const b = document.createElement("button");
        b.className = `dot-btn${i === 0 ? " active" : ""}`;
        b.addEventListener("click", () => {
          goTo(i);
          resetAutoTimer();
        });
        dots.appendChild(b);
      }
    };

    const initSections = () => {
      sections.forEach((s, i) => {
        s.style.top = `${i * 100}vh`;
        s.style.position = "absolute";
        s.style.width = "100%";
        s.style.height = "100vh";
      });
      buildDots();
      goTo(0, true);
      startAutoTimer();
    };

    const showToast = (m: string) => {
      toast.textContent = m;
      toast.classList.add("on");
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => toast.classList.remove("on"), 2500);
    };

    const renderCart = () => {
      const n = cart.reduce((s, i) => s + i.qty, 0);
      bdg.textContent = String(n);
      bdg.classList.toggle("on", n > 0);

      cTot.textContent = `$${cart
        .reduce((s, i) => s + i.price * i.qty, 0)
        .toLocaleString()}`;

      if (!cart.length) {
        cBody.innerHTML =
          '<div class="c-empty"><p>Your cart is empty</p><span>Discover our collection</span></div>';
        return;
      }

      cBody.innerHTML = cart
        .map(
          (i) =>
            `<div class="c-item"><div class="c-thumb"></div><div class="c-det"><div><div class="c-cat">${i.cat}</div><div class="c-name">${i.name}${
              i.qty > 1 ? ` ×${i.qty}` : ""
            }</div><div class="c-price">$${(i.price * i.qty).toLocaleString()}</div></div><span class="c-del" onclick="del('${i.name}')">Remove</span></div></div>`,
        )
        .join("");
    };

    const del = (name: string) => {
      cart = cart.filter((i) => i.name !== name);
      renderCart();
    };

    const addToCart = (name: string, cat: string, price: number) => {
      const ex = cart.find((i) => i.name === name);
      if (ex) ex.qty += 1;
      else cart.push({ name, cat, price, qty: 1 });
      renderCart();
      showToast(`${name} added`);
    };

    const openCart = () => {
      resetAutoTimer();
      cPan.classList.add("on");
      cBg.classList.add("on");
      renderCart();
    };

    const closeCart = () => {
      cPan.classList.remove("on");
      cBg.classList.remove("on");
    };

    goToRef.current = goTo;
    addToCartRef.current = addToCart;
    openCartRef.current = openCart;
    closeCartRef.current = closeCart;
    (window as Window & { del?: (name: string) => void }).del = del;

    const onLoad = () => {
      loaderTimeout = setTimeout(() => {
        loader.classList.add("gone");
        initSections();
      }, 1600);
    };

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      cur.style.left = `${mx}px`;
      cur.style.top = `${my}px`;
    };

    const loop = () => {
      tx += (mx - tx) * 0.09;
      ty += (my - ty) * 0.09;
      curR.style.left = `${tx}px`;
      curR.style.top = `${ty}px`;
      loopId = requestAnimationFrame(loop);
    };

    const onEnter = () => document.body.classList.add("hov");
    const onLeave = () => document.body.classList.remove("hov");

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel < 900) return;
      lastWheel = now;
      if (e.deltaY > 0) goTo(current + 1);
      else goTo(current - 1);
      resetAutoTimer();
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const now = Date.now();
      if (now - touchLast < 900) return;
      touchLast = now;
      const dy = touchY - (e.changedTouches[0]?.clientY ?? 0);
      if (Math.abs(dy) > 40) {
        if (dy > 0) goTo(current + 1);
        else goTo(current - 1);
        resetAutoTimer();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        goTo(current + 1);
        resetAutoTimer();
      }
      if (e.key === "ArrowUp" || e.key === "PageUp") {
        goTo(current - 1);
        resetAutoTimer();
      }
    };

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);

    document.addEventListener("mousemove", onMouseMove);
    loop();

    hoverTargets.forEach((el) => {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    });

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    renderCart();

    return () => {
      window.removeEventListener("load", onLoad);
      document.removeEventListener("mousemove", onMouseMove);
      hoverTargets.forEach((el) => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      });
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);

      if (loopId) cancelAnimationFrame(loopId);
      if (timerAnim) cancelAnimationFrame(timerAnim);
      if (autoTimer) clearInterval(autoTimer);
      if (loaderTimeout) clearTimeout(loaderTimeout);
      if (goToTimeout) clearTimeout(goToTimeout);
      if (toastTimeout) clearTimeout(toastTimeout);

      delete (window as Window & { del?: (name: string) => void }).del;
    };
  }, []);

  return (
    <>
      <style jsx global>{`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#f5f4f1;--bg2:#edeae5;--bg3:#e4e1db;
  --ink:#1a1916;--ink2:#4a4844;--ink3:#8a8784;
  --line:#d5d2cc;--gold:#9a7a45;
  --expo:cubic-bezier(.19,1,.22,1);
  --inout:cubic-bezier(.77,0,.175,1);
}
html,body{width:100%;height:100%;overflow:hidden}
body{background:var(--bg);color:var(--ink);font-family:'DM Sans',sans-serif;cursor:none}
#loader{position:fixed;inset:0;z-index:10000;background:var(--bg);display:flex;align-items:center;justify-content:center;transition:opacity .9s ease,visibility .9s ease}
#loader.gone{opacity:0;visibility:hidden;pointer-events:none}
.lw{font-family:'Cormorant Garamond',serif;font-size:clamp(36px,5vw,72px);font-weight:300;letter-spacing:.4em;text-transform:uppercase;overflow:hidden;color:var(--ink)}
.lw span{display:inline-block;transform:translateY(110%);animation:lUp .9s var(--expo) .3s forwards}
.ll{position:absolute;bottom:0;left:0;height:2px;background:var(--gold);width:0;animation:lineG 1.4s var(--expo) .2s forwards}
@keyframes lUp{to{transform:translateY(0)}}
@keyframes lineG{to{width:100%}}
.cur{position:fixed;width:8px;height:8px;background:var(--ink);border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);transition:width .3s,height .3s,background .3s}
.cur-r{position:fixed;width:34px;height:34px;border:1px solid rgba(26,25,22,.2);border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .4s,height .4s,border-color .4s}
body.hov .cur{width:14px;height:14px;background:var(--gold)}
body.hov .cur-r{width:52px;height:52px;border-color:var(--gold)}
nav{position:fixed;top:0;left:0;right:0;z-index:500;padding:28px 56px;display:flex;align-items:center;justify-content:space-between;transition:padding .6s var(--expo),background .6s,border-color .6s;border-bottom:1px solid transparent;pointer-events:all}
nav.sc{padding:18px 56px;background:rgba(245,244,241,.93);backdrop-filter:blur(20px);border-bottom:1px solid var(--line)}
.n-logo{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:500;letter-spacing:.4em;text-transform:uppercase;color:var(--ink);text-decoration:none}
.n-c{display:flex;gap:44px}
.n-c a{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--ink);text-decoration:none;opacity:.4;transition:opacity .3s;position:relative}
.n-c a::after{content:'';position:absolute;bottom:-3px;left:0;width:0;height:1px;background:var(--gold);transition:width .4s var(--expo)}
.n-c a:hover{opacity:1}
.n-c a:hover::after{width:100%}
.n-r{display:flex;align-items:center;gap:28px}
.n-r span{font-size:11px;letter-spacing:.15em;text-transform:uppercase;opacity:.4;cursor:pointer;transition:opacity .3s;color:var(--ink)}
.n-r span:hover{opacity:1}
.ci{position:relative;width:38px;height:38px;border:1px solid var(--line);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;background:transparent;color:var(--ink);transition:all .4s var(--expo);font-size:14px}
.ci:hover{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.bdg{position:absolute;top:-4px;right:-4px;width:17px;height:17px;background:var(--gold);color:#fff;border-radius:50%;font-size:9px;font-weight:600;display:flex;align-items:center;justify-content:center;transform:scale(0);transition:transform .3s var(--expo)}
.bdg.on{transform:scale(1)}
#fp{position:fixed;inset:0;will-change:transform;transition:transform 1s var(--expo)}
.fp-sec{position:absolute;left:0;right:0;height:100vh;overflow:hidden}
.dots{position:fixed;right:36px;top:50%;transform:translateY(-50%);z-index:600;display:flex;flex-direction:column;gap:12px}
.dot-btn{width:6px;height:6px;border-radius:50%;background:var(--line);border:none;cursor:pointer;transition:all .4s var(--expo);position:relative}
.dot-btn::after{content:'';position:absolute;inset:-6px;border-radius:50%}
.dot-btn.active{background:var(--gold);transform:scale(1.4)}
.dot-btn:hover{background:var(--ink)}
.timer-bar{position:fixed;bottom:0;left:0;z-index:600;height:2px;background:var(--gold);width:0;transition:none}
.progress{position:fixed;left:36px;top:50%;transform:translateY(-50%);z-index:600;display:flex;flex-direction:column;align-items:center;gap:8px}
.prog-num{font-family:'Cormorant Garamond',serif;font-size:11px;color:var(--ink3);letter-spacing:.1em}
.prog-line{width:1px;height:48px;background:var(--line);position:relative;overflow:hidden}
.prog-fill{position:absolute;top:0;left:0;right:0;background:var(--gold);height:0;transition:height .3s}
.prog-total{font-family:'Cormorant Garamond',serif;font-size:11px;color:var(--line);letter-spacing:.1em}
.sec-hero{background:var(--bg);top:0}
.hero-grid{height:100vh;display:grid;grid-template-columns:1fr 1fr}
.h-left{display:flex;flex-direction:column;justify-content:flex-end;padding:0 56px 90px;position:relative;z-index:2}
.h-right{position:relative;overflow:hidden;background:var(--bg2)}
.h-vis{width:100%;height:100%;background:var(--bg2);position:relative}
.h-vis::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 40% 55%,rgba(154,122,69,.14) 0%,transparent 58%)}
.h-vis::after{content:'';position:absolute;width:40%;height:50%;bottom:17%;left:30%;background:radial-gradient(ellipse at 50% 42%,rgba(154,122,69,.22),rgba(154,122,69,.03));border-radius:42% 58% 55% 45%/47% 53% 47% 53%;animation:blob 9s ease-in-out infinite;filter:blur(1.5px)}
@keyframes blob{0%,100%{border-radius:42% 58% 55% 45%/47% 53% 47% 53%}33%{border-radius:56% 44% 42% 58%/58% 42% 58% 42%}66%{border-radius:47% 53% 58% 42%/53% 47% 53% 47%}}
.h-grid-lines{position:absolute;inset:0;background-image:repeating-linear-gradient(0deg,transparent,transparent 60px,rgba(26,25,22,.03) 60px,rgba(26,25,22,.03) 61px),repeating-linear-gradient(90deg,transparent,transparent 60px,rgba(26,25,22,.03) 60px,rgba(26,25,22,.03) 61px)}
.h-ol{position:absolute;inset:0;background:linear-gradient(90deg,var(--bg) 0%,transparent 42%);z-index:1}
.h-tag{position:absolute;left:28px;bottom:44px;z-index:3;background:white;border:1px solid var(--line);padding:16px 20px;min-width:185px;box-shadow:0 4px 24px rgba(26,25,22,.06)}
.ht-l{font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:4px}
.ht-n{font-family:'Cormorant Garamond',serif;font-size:16px;color:var(--ink);margin-bottom:3px}
.ht-p{font-size:12px;color:var(--ink3)}
.h-chip{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--line);padding:7px 15px;margin-bottom:36px;font-size:10px;letter-spacing:.25em;text-transform:uppercase;color:var(--gold);background:var(--bg);width:fit-content}
.blink-dot{width:5px;height:5px;background:var(--gold);border-radius:50%;animation:blink 2.5s infinite}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}
.h-t{font-family:'Cormorant Garamond',serif;font-size:clamp(52px,7vw,100px);font-weight:300;line-height:.92;color:var(--ink);margin-bottom:32px}
.h-t em{font-style:italic;color:var(--gold)}
.h-s{font-size:14px;line-height:1.9;color:var(--ink3);max-width:350px;margin-bottom:48px}
.h-b{display:flex;gap:16px}
.h-side{position:absolute;bottom:60px;right:56px;z-index:2;font-family:'Cormorant Garamond',serif;font-size:10px;letter-spacing:.2em;color:var(--ink3);writing-mode:vertical-rl;display:flex;align-items:center;gap:14px}
.h-ln{width:1px;height:48px;background:linear-gradient(to bottom,var(--gold),transparent)}
.sec-products{background:var(--bg)}
.ticker{padding:14px 0;border-bottom:1px solid var(--line);overflow:hidden;background:var(--bg2);flex-shrink:0}
.t-i{display:flex;animation:tick 40s linear infinite;white-space:nowrap}
.t-i:hover{animation-play-state:paused}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.ti{display:inline-flex;align-items:center;gap:22px;padding:0 36px;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--ink3);flex-shrink:0}
.tm{color:var(--gold);font-size:12px}
.prod-wrap{height:calc(100vh - 48px);display:flex;flex-direction:column;padding:60px 56px 48px}
.pr-head{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:48px;flex-shrink:0}
.pr-title{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,3.5vw,46px);font-weight:400;line-height:1.1;color:var(--ink)}
.pr-title em{font-style:italic;color:var(--gold)}
.va{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink3);cursor:pointer;display:flex;align-items:center;gap:10px;transition:color .3s,gap .3s}
.va:hover{color:var(--ink);gap:16px}
.ey{display:inline-flex;align-items:center;gap:14px;font-size:10px;letter-spacing:.35em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
.ey::before{content:'';width:24px;height:1px;background:var(--gold)}
.pg{display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:repeat(2,1fr);gap:3px;flex:1;min-height:0}
.pc{position:relative;overflow:hidden;cursor:pointer;background:var(--bg2)}
.pc:nth-child(1){grid-column:span 5;grid-row:span 2}
.pc:nth-child(2){grid-column:span 4}
.pc:nth-child(3){grid-column:span 3}
.pc:nth-child(4){grid-column:span 3}
.pc:nth-child(5){grid-column:span 4}
.pc-img{width:100%;height:100%;position:relative;overflow:hidden}
.pc-v{width:100%;height:100%;transition:transform .9s var(--expo)}
.pc:hover .pc-v{transform:scale(1.06)}
.v1{background:linear-gradient(150deg,#e8e2d8 0%,#dcd4c6 35%,#cec4b2 60%,#e0d8cc 100%)}
.v2{background:linear-gradient(160deg,#dce4de 0%,#ccd8ce 40%,#dce4de 100%)}
.v3{background:linear-gradient(140deg,#dcdce8 0%,#cccce0 60%,#e0e0f0 100%)}
.v4{background:linear-gradient(155deg,#e8dede 0%,#d8c8c8 50%,#e8dada 100%)}
.v5{background:linear-gradient(145deg,#e4e4dc 0%,#d4d4c4 50%,#e8e8dc 100%)}
.v1::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(154,122,69,.14) 0%,transparent 60%)}
.v2::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 40% 60%,rgba(60,130,70,.1) 0%,transparent 55%)}
.v3::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 55% 35%,rgba(80,70,160,.1) 0%,transparent 55%)}
.v4::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 45% 55%,rgba(170,70,50,.09) 0%,transparent 50%)}
.v5::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(110,130,50,.09) 0%,transparent 55%)}
.v1::after{content:'';position:absolute;width:36%;height:46%;bottom:20%;left:32%;background:rgba(170,148,108,.22);border-radius:40% 60% 50% 50%/50% 50% 60% 40%;filter:blur(1px)}
.v2::after{content:'';position:absolute;width:30%;height:54%;bottom:18%;left:35%;background:rgba(90,130,90,.2);clip-path:polygon(50% 0%,100% 25%,85% 100%,15% 100%,0% 25%);filter:blur(1px)}
.v3::after{content:'';position:absolute;width:40%;height:42%;bottom:22%;left:30%;background:rgba(90,90,170,.18);border-radius:50%;filter:blur(2px)}
.v4::after{content:'';position:absolute;width:34%;height:48%;bottom:20%;left:33%;background:rgba(170,90,70,.18);clip-path:polygon(20% 0%,80% 0%,100% 20%,100% 80%,80% 100%,20% 100%,0% 80%,0% 20%);filter:blur(1px)}
.v5::after{content:'';position:absolute;width:38%;height:44%;bottom:20%;left:31%;background:rgba(130,140,70,.17);border-radius:20% 80% 20% 80%/80% 20% 80% 20%;filter:blur(1px)}
.pc-info{position:absolute;bottom:0;left:0;right:0;padding:20px 18px 16px;background:linear-gradient(to top,rgba(245,244,241,.98) 0%,rgba(245,244,241,.65) 55%,transparent 100%);transform:translateY(6px);transition:transform .5s var(--expo)}
.pc:hover .pc-info{transform:translateY(0)}
.pc-cat{font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:3px}
.pc-name{font-family:'Cormorant Garamond',serif;font-size:15px;font-weight:400;color:var(--ink);margin-bottom:3px}
.pc:nth-child(1) .pc-name{font-size:20px}
.pc-row{display:flex;justify-content:space-between;align-items:center;margin-top:8px}
.pc-price{font-size:12px;color:var(--ink3)}
.pc-add{background:var(--ink);color:var(--bg);border:none;padding:7px 14px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:10px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;opacity:0;transform:translateY(5px);transition:all .4s var(--expo)}
.pc:hover .pc-add{opacity:1;transform:translateY(0)}
.pc-add:hover{background:var(--gold)}
.pc-bdg{position:absolute;top:12px;left:12px;background:var(--ink);color:var(--bg);font-size:8px;letter-spacing:.2em;font-weight:600;text-transform:uppercase;padding:3px 9px}
.pc-bdg.g{background:var(--gold)}
.sec-about{background:var(--bg2)}
.about-inner{height:100vh;display:grid;grid-template-columns:1fr 1fr;gap:0;align-items:stretch}
.a-vis-wrap{position:relative;overflow:hidden;background:var(--bg3)}
.a-frame{width:100%;height:100%;position:relative}
.a-frame::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 42% 52%,rgba(154,122,69,.1) 0%,transparent 60%)}
.a-grid{position:absolute;inset:0;background-image:repeating-linear-gradient(0deg,transparent,transparent 70px,rgba(26,25,22,.04) 70px,rgba(26,25,22,.04) 71px),repeating-linear-gradient(90deg,transparent,transparent 70px,rgba(26,25,22,.04) 70px,rgba(26,25,22,.04) 71px)}
.a-border{position:absolute;top:40px;left:40px;right:-16px;bottom:-16px;border:1px solid var(--line);pointer-events:none}
.a-num{position:absolute;bottom:40px;left:40px;font-family:'Cormorant Garamond',serif;font-size:80px;font-weight:300;line-height:1;color:rgba(26,25,22,.04);user-select:none}
.a-obj{position:absolute;width:35%;height:45%;bottom:20%;left:32%;background:radial-gradient(ellipse at 50% 45%,rgba(154,122,69,.16),rgba(154,122,69,.02));border-radius:42% 58% 55% 45%/47% 53% 47% 53%;animation:blob 9s ease-in-out infinite}
.a-content{display:flex;flex-direction:column;justify-content:center;padding:80px 72px}
.a-title{font-family:'Cormorant Garamond',serif;font-size:clamp(32px,3.5vw,52px);font-weight:400;line-height:1.1;color:var(--ink);margin:20px 0 28px}
.a-title em{font-style:italic;color:var(--gold)}
.a-body{font-size:14px;line-height:1.95;color:var(--ink3);margin-bottom:48px}
.stats{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);margin-bottom:48px}
.st{padding:24px 20px;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
.st:nth-child(2n){border-right:none}
.st:nth-child(3),.st:nth-child(4){border-bottom:none}
.sn{font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:400;color:var(--gold);line-height:1;margin-bottom:5px}
.sl{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink3)}
.sec-more{background:var(--bg)}
.more-inner{height:100vh;display:flex;flex-direction:column;padding:80px 56px 60px}
.more-head{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:48px;flex-shrink:0}
.more-title{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,3.5vw,46px);font-weight:400;color:var(--ink)}
.more-title em{font-style:italic;color:var(--gold)}
.sh{font-size:11px;letter-spacing:.15em;color:var(--ink3)}
.ht{display:flex;gap:3px;flex:1;min-height:0}
.hc{flex:1;position:relative;cursor:pointer;overflow:hidden;min-width:0}
.hc-img{width:100%;height:100%;overflow:hidden}
.hc-v{width:100%;height:100%;transition:transform .8s var(--expo)}
.hc:hover .hc-v{transform:scale(1.05)}
.ha{background:linear-gradient(155deg,#e6e0d6 0%,#d2cabb 50%,#ddd6c8 100%)}
.hb{background:linear-gradient(155deg,#dae2de 0%,#c6d4ce 50%,#d6e0da 100%)}
.hc_{background:linear-gradient(155deg,#e2dcdc 0%,#cec0c0 50%,#ddd0d0 100%)}
.hd{background:linear-gradient(155deg,#e0e0d8 0%,#ccccbe 50%,#dcdcd4 100%)}
.he{background:linear-gradient(155deg,#e2dede 0%,#d2cbcb 50%,#ddd4d4 100%)}
.hf{background:linear-gradient(155deg,#dce4dc 0%,#c8d4c8 50%,#d8e0d8 100%)}
.hc-info{position:absolute;bottom:0;left:0;right:0;padding:20px 18px 16px;background:linear-gradient(to top,rgba(245,244,241,.98) 0%,rgba(245,244,241,.5) 55%,transparent 100%);transform:translateY(6px);transition:transform .5s var(--expo)}
.hc:hover .hc-info{transform:translateY(0)}
.hc-cat{font-size:9px;letter-spacing:.25em;text-transform:uppercase;color:var(--gold);margin-bottom:3px}
.hc-name{font-family:'Cormorant Garamond',serif;font-size:15px;font-weight:400;color:var(--ink);margin-bottom:3px}
.hc-price{font-size:12px;color:var(--ink3)}
.sec-end{background:var(--bg2)}
.end-inner{height:100vh;display:grid;grid-template-columns:1fr 1fr}
.end-quote{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:80px 72px;border-right:1px solid var(--line)}
.qm{font-family:'Cormorant Garamond',serif;font-size:100px;line-height:.5;color:var(--gold);opacity:.25;margin-bottom:48px}
.qt{font-family:'Cormorant Garamond',serif;font-size:clamp(22px,2.5vw,34px);font-weight:300;font-style:italic;line-height:1.6;color:var(--ink2);margin-bottom:32px}
.qa{font-size:10px;letter-spacing:.35em;text-transform:uppercase;color:var(--gold)}
.end-nl{display:flex;flex-direction:column;justify-content:center;padding:80px 72px}
.nl-t{font-family:'Cormorant Garamond',serif;font-size:clamp(26px,3vw,42px);font-weight:400;line-height:1.15;color:var(--ink);margin:20px 0 16px}
.nl-t em{font-style:italic;color:var(--gold)}
.nl-s{font-size:14px;color:var(--ink3);line-height:1.8;margin-bottom:36px}
.nl-f{display:flex;border:1px solid var(--line)}
.nl-in{flex:1;background:transparent;border:none;padding:15px 20px;color:var(--ink);font-family:'DM Sans',sans-serif;font-size:13px;outline:none}
.nl-in::placeholder{color:var(--ink3)}
.nl-btn{background:var(--ink);color:var(--bg);border:none;padding:15px 28px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:10px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;transition:background .3s;white-space:nowrap}
.nl-btn:hover{background:var(--gold)}
.nl-note{font-size:11px;color:var(--ink3);margin-top:14px;line-height:1.6}
.end-foot{position:absolute;bottom:0;left:0;right:0;border-top:1px solid var(--line);padding:20px 56px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--ink3);background:var(--bg2)}
.ef-links{display:flex;gap:24px}
.ef-links a{color:var(--ink3);text-decoration:none;transition:color .3s;font-size:11px}
.ef-links a:hover{color:var(--ink)}
.bp{background:var(--ink);color:var(--bg);padding:14px 36px;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;position:relative;overflow:hidden;transition:color .4s}
.bp::before{content:'';position:absolute;inset:0;background:var(--gold);transform:translateX(-101%);transition:transform .55s var(--inout)}
.bp:hover::before{transform:translateX(0)}
.bp span{position:relative;z-index:1}
.bg-btn{background:transparent;color:var(--ink);padding:14px 30px;border:1px solid var(--line);cursor:pointer;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:400;letter-spacing:.2em;text-transform:uppercase;transition:all .4s var(--expo)}
.bg-btn:hover{border-color:var(--ink)}
.c-bg{position:fixed;inset:0;z-index:800;background:rgba(26,25,22,.35);backdrop-filter:blur(8px);opacity:0;pointer-events:none;transition:opacity .5s ease}
.c-bg.on{opacity:1;pointer-events:all}
.c-pan{position:fixed;top:0;right:0;bottom:0;width:400px;z-index:900;background:var(--bg);border-left:1px solid var(--line);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .6s var(--expo)}
.c-pan.on{transform:translateX(0)}
.c-h{padding:32px 36px 26px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line)}
.c-h h2{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:400;color:var(--ink)}
.c-x{width:36px;height:36px;background:var(--bg2);border:none;color:var(--ink);font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .3s}
.c-x:hover{background:var(--line)}
.c-body{flex:1;overflow-y:auto;padding:8px 36px}
.c-item{display:flex;gap:16px;padding:20px 0;border-bottom:1px solid var(--line)}
.c-thumb{width:64px;height:80px;background:var(--bg2);flex-shrink:0}
.c-det{flex:1;display:flex;flex-direction:column;justify-content:space-between}
.c-cat{font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.c-name{font-family:'Cormorant Garamond',serif;font-size:15px;font-weight:400;color:var(--ink);margin:3px 0}
.c-price{font-size:12px;color:var(--ink3)}
.c-del{font-size:10px;color:#c0392b;cursor:pointer;text-decoration:underline;margin-top:4px}
.c-foot{padding:26px 36px;border-top:1px solid var(--line)}
.c-tot{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.c-tot span{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink3)}
.c-tot strong{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:400;color:var(--ink)}
.c-btn{width:100%;background:var(--ink);color:var(--bg);border:none;padding:16px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.25em;text-transform:uppercase;transition:background .3s}
.c-btn:hover{background:var(--gold)}
.c-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:12px;padding:60px 0;text-align:center}
.c-empty p{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:300;color:var(--ink3)}
.c-empty span{font-size:12px;color:var(--ink3);opacity:.6}
.toast{position:fixed;bottom:36px;left:50%;z-index:9000;transform:translateX(-50%) translateY(20px);background:var(--ink);color:var(--bg);padding:13px 28px;font-size:10px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;pointer-events:none;opacity:0;transition:all .5s var(--expo)}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}
.fp-sec .anim-up{opacity:0;transform:translateY(40px);transition:opacity .8s var(--expo),transform .8s var(--expo)}
.fp-sec.active .anim-up{opacity:1;transform:translateY(0)}
.fp-sec .anim-up:nth-child(2){transition-delay:.1s}
.fp-sec .anim-up:nth-child(3){transition-delay:.2s}
.fp-sec .anim-up:nth-child(4){transition-delay:.3s}
.anim-d1{transition-delay:.1s!important}
.anim-d2{transition-delay:.2s!important}
.anim-d3{transition-delay:.3s!important}
.anim-d4{transition-delay:.4s!important}
.anim-d5{transition-delay:.5s!important}
`}</style>

      <div id="loader">
        <div className="lw">
          <span>A R C A</span>
        </div>
        <div className="ll"></div>
      </div>
      <div className="cur" id="cur"></div>
      <div className="cur-r" id="curR"></div>

      <div className="timer-bar" id="timerBar"></div>
      <div className="dots" id="dots"></div>

      <div className="progress" id="progress">
        <div className="prog-num" id="progCur">
          01
        </div>
        <div className="prog-line">
          <div className="prog-fill" id="progFill"></div>
        </div>
        <div className="prog-total" id="progTot">
          05
        </div>
      </div>

      <nav id="nav">
        <a href="#" className="n-logo">
          Arca
        </a>
        <div className="n-c">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goToRef.current(0);
            }}
          >
            Home
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goToRef.current(1);
            }}
          >
            Collection
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goToRef.current(2);
            }}
          >
            About
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goToRef.current(3);
            }}
          >
            More
          </a>
        </div>
        <div className="n-r">
          <span>Search</span>
          <div style={{ position: "relative" }}>
            <div
              className="ci"
              onClick={() => {
                openCartRef.current();
              }}
            >
              ◯
              <div className="bdg" id="bdg">
                0
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div
        className="c-bg"
        id="cBg"
        onClick={() => {
          closeCartRef.current();
        }}
      ></div>
      <div className="c-pan" id="cPan">
        <div className="c-h">
          <h2>Selection</h2>
          <button
            className="c-x"
            onClick={() => {
              closeCartRef.current();
            }}
          >
            ✕
          </button>
        </div>
        <div className="c-body" id="cBody"></div>
        <div className="c-foot">
          <div className="c-tot">
            <span>Total</span>
            <strong id="cTot">$0</strong>
          </div>
          <button className="c-btn">Proceed to Checkout →</button>
        </div>
      </div>
      <div className="toast" id="toast"></div>

      <div id="fp">
        <div className="fp-sec sec-hero" style={{ top: 0 }}>
          <div className="hero-grid">
            <div className="h-left">
              <div className="h-chip anim-up">
                <div className="blink-dot"></div>New Arrivals 2025
              </div>
              <h1 className="h-t anim-up">
                Objects
                <br />
                of <em>Rare</em>
                <br />
                Beauty
              </h1>
              <p className="h-s anim-up">
                Handcrafted pieces that bridge the space between function and sculpture. Chosen for
                honesty of material and mastery of form.
              </p>
              <div className="h-b anim-up">
                <button
                  className="bp"
                  onClick={() => {
                    goToRef.current(1);
                  }}
                >
                  <span>Explore Collection</span>
                </button>
                <button
                  className="bg-btn"
                  onClick={() => {
                    goToRef.current(2);
                  }}
                >
                  Our Story
                </button>
              </div>
            </div>
            <div className="h-right">
              <div className="h-vis">
                <div className="h-grid-lines"></div>
              </div>
              <div className="h-ol"></div>
              <div className="h-tag anim-up anim-d4">
                <div className="ht-l">Featured Piece</div>
                <div className="ht-n">Amber Vessel No.7</div>
                <div className="ht-p">$1,240</div>
              </div>
            </div>
          </div>
          <div className="h-side anim-up anim-d5">
            <div className="h-ln"></div>Collection 01
          </div>
        </div>

        <div className="fp-sec sec-products" style={{ top: "100vh" }}>
          <div className="ticker">
            <div className="t-i">
              <span className="ti">
                Handcrafted Objects<span className="tm">✦</span>
              </span>
              <span className="ti">
                Studio Collection 2025<span className="tm">✦</span>
              </span>
              <span className="ti">
                Free Shipping Over $500<span className="tm">✦</span>
              </span>
              <span className="ti">
                Artisan Made<span className="tm">✦</span>
              </span>
              <span className="ti">
                Limited Editions<span className="tm">✦</span>
              </span>
              <span className="ti">
                Sustainable Materials<span className="tm">✦</span>
              </span>
              <span className="ti">
                Handcrafted Objects<span className="tm">✦</span>
              </span>
              <span className="ti">
                Studio Collection 2025<span className="tm">✦</span>
              </span>
              <span className="ti">
                Free Shipping Over $500<span className="tm">✦</span>
              </span>
              <span className="ti">
                Artisan Made<span className="tm">✦</span>
              </span>
              <span className="ti">
                Limited Editions<span className="tm">✦</span>
              </span>
              <span className="ti">
                Sustainable Materials<span className="tm">✦</span>
              </span>
            </div>
          </div>
          <div className="prod-wrap">
            <div className="pr-head">
              <div>
                <div className="ey anim-up">Curated Pieces</div>
                <h2 className="pr-title anim-up anim-d1">
                  The <em>Collection</em>
                </h2>
              </div>
              <div className="va anim-up anim-d2">View all 48 pieces →</div>
            </div>
            <div className="pg">
              <div
                className="pc anim-up"
                onClick={() => {
                  addToCartRef.current("Amber Vessel No.7", "Ceramics", 1240);
                }}
              >
                <div className="pc-img">
                  <div className="pc-v v1"></div>
                </div>
                <div className="pc-bdg g">New</div>
                <div className="pc-info">
                  <div className="pc-cat">Ceramics</div>
                  <div className="pc-name">Amber Vessel No.7</div>
                  <div className="pc-row">
                    <div className="pc-price">$1,240</div>
                    <button
                      className="pc-add"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCartRef.current("Amber Vessel No.7", "Ceramics", 1240);
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
              <div
                className="pc anim-up anim-d1"
                onClick={() => {
                  addToCartRef.current("Forest Carafe", "Glass", 680);
                }}
              >
                <div className="pc-img">
                  <div className="pc-v v2"></div>
                </div>
                <div className="pc-info">
                  <div className="pc-cat">Glass</div>
                  <div className="pc-name">Forest Carafe</div>
                  <div className="pc-row">
                    <div className="pc-price">$680</div>
                    <button
                      className="pc-add"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCartRef.current("Forest Carafe", "Glass", 680);
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
              <div
                className="pc anim-up anim-d2"
                onClick={() => {
                  addToCartRef.current("Indigo Vase", "Glass", 860);
                }}
              >
                <div className="pc-img">
                  <div className="pc-v v3"></div>
                </div>
                <div className="pc-bdg">Ltd</div>
                <div className="pc-info">
                  <div className="pc-cat">Glass</div>
                  <div className="pc-name">Indigo Vase</div>
                  <div className="pc-row">
                    <div className="pc-price">$860</div>
                    <button
                      className="pc-add"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCartRef.current("Indigo Vase", "Glass", 860);
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
              <div
                className="pc anim-up anim-d1"
                onClick={() => {
                  addToCartRef.current("Terra Bowl", "Ceramics", 420);
                }}
              >
                <div className="pc-img">
                  <div className="pc-v v4"></div>
                </div>
                <div className="pc-info">
                  <div className="pc-cat">Ceramics</div>
                  <div className="pc-name">Terra Bowl</div>
                  <div className="pc-row">
                    <div className="pc-price">$420</div>
                    <button
                      className="pc-add"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCartRef.current("Terra Bowl", "Ceramics", 420);
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
              <div
                className="pc anim-up anim-d2"
                onClick={() => {
                  addToCartRef.current("Citrine Plate", "Ceramics", 320);
                }}
              >
                <div className="pc-img">
                  <div className="pc-v v5"></div>
                </div>
                <div className="pc-info">
                  <div className="pc-cat">Ceramics</div>
                  <div className="pc-name">Citrine Plate</div>
                  <div className="pc-row">
                    <div className="pc-price">$320</div>
                    <button
                      className="pc-add"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCartRef.current("Citrine Plate", "Ceramics", 320);
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fp-sec sec-about" style={{ top: "200vh" }}>
          <div className="about-inner">
            <div className="a-vis-wrap">
              <div className="a-frame">
                <div className="a-grid"></div>
                <div className="a-border"></div>
                <div className="a-obj"></div>
                <div className="a-num">01</div>
              </div>
            </div>
            <div className="a-content">
              <div className="ey anim-up">Our Philosophy</div>
              <h2 className="a-title anim-up anim-d1">
                Made to <em>Last</em>
                <br />a Lifetime
              </h2>
              <p className="a-body anim-up anim-d2">
                We collaborate with master artisans across three continents — each piece chosen not
                for trend, but for truth. The truth of skilled hands, honest materials, and
                purposeful form that only improves with age.
              </p>
              <div className="stats anim-up anim-d3">
                <div className="st">
                  <div className="sn">48+</div>
                  <div className="sl">Unique Pieces</div>
                </div>
                <div className="st">
                  <div className="sn">12</div>
                  <div className="sl">Artisan Studios</div>
                </div>
                <div className="st">
                  <div className="sn">3</div>
                  <div className="sl">Continents</div>
                </div>
                <div className="st">
                  <div className="sn">∞</div>
                  <div className="sl">Year Guarantee</div>
                </div>
              </div>
              <button className="bp anim-up anim-d4">
                <span>Read Our Story →</span>
              </button>
            </div>
          </div>
        </div>

        <div className="fp-sec sec-more" style={{ top: "300vh" }}>
          <div className="more-inner">
            <div className="more-head">
              <div>
                <div className="ey anim-up">Also Available</div>
                <h2 className="more-title anim-up anim-d1">
                  More <em>Discoveries</em>
                </h2>
              </div>
              <div className="sh anim-up anim-d2">6 pieces</div>
            </div>
            <div className="ht">
              <div
                className="hc anim-up"
                onClick={() => {
                  addToCartRef.current("Obsidian Cup", "Glass", 290);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v ha"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Glass</div>
                  <div className="hc-name">Obsidian Cup</div>
                  <div className="hc-price">$290</div>
                </div>
              </div>
              <div
                className="hc anim-up anim-d1"
                onClick={() => {
                  addToCartRef.current("Deep Sea Tray", "Wood", 540);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v hb"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Wood</div>
                  <div className="hc-name">Deep Sea Tray</div>
                  <div className="hc-price">$540</div>
                </div>
              </div>
              <div
                className="hc anim-up anim-d2"
                onClick={() => {
                  addToCartRef.current("Crimson Stone", "Stone", 780);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v hc_"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Stone</div>
                  <div className="hc-name">Crimson Stone</div>
                  <div className="hc-price">$780</div>
                </div>
              </div>
              <div
                className="hc anim-up anim-d3"
                onClick={() => {
                  addToCartRef.current("Sage Form", "Ceramics", 450);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v hd"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Ceramics</div>
                  <div className="hc-name">Sage Form</div>
                  <div className="hc-price">$450</div>
                </div>
              </div>
              <div
                className="hc anim-up anim-d4"
                onClick={() => {
                  addToCartRef.current("Ember Plate", "Ceramics", 380);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v he"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Ceramics</div>
                  <div className="hc-name">Ember Plate</div>
                  <div className="hc-price">$380</div>
                </div>
              </div>
              <div
                className="hc anim-up anim-d5"
                onClick={() => {
                  addToCartRef.current("Moss Sculpture", "Mixed", 1400);
                }}
              >
                <div className="hc-img">
                  <div className="hc-v hf"></div>
                </div>
                <div className="hc-info">
                  <div className="hc-cat">Mixed</div>
                  <div className="hc-name">Moss Sculpture</div>
                  <div className="hc-price">$1,400</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fp-sec sec-end" style={{ top: "400vh", position: "relative" }}>
          <div className="end-inner">
            <div className="end-quote">
              <div className="qm anim-up">&quot;</div>
              <p className="qt anim-up anim-d1">
                ARCA doesn&apos;t sell objects. They sell a way of seeing a daily reminder that
                beauty is not ornamental, it is essential.
              </p>
              <div className="qa anim-up anim-d2">— Hana Karim, Interior Architect, Tokyo</div>
            </div>
            <div className="end-nl">
              <div className="ey anim-up">Stay in Touch</div>
              <h2 className="nl-t anim-up anim-d1">
                Early Access &amp;
                <br />
                <em>Rare Finds</em>
              </h2>
              <p className="nl-s anim-up anim-d2">
                First access to limited editions and occasional essays on material culture.
              </p>
              <div className="nl-f anim-up anim-d3">
                <input className="nl-in" type="email" placeholder="your@email.com" />
                <button className="nl-btn">Subscribe</button>
              </div>
              <p className="nl-note anim-up anim-d4">
                By subscribing you agree to our privacy policy.
              </p>
            </div>
          </div>
          <div className="end-foot">
            <span>© 2025 ARCA Studio. All rights reserved.</span>
            <div className="ef-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Instagram</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
