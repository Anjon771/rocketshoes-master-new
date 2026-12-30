// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Countdown, up through the sky, and a soft landing
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  function scene(p) {
    const u = part(p, 0.22, 0.5), s = part(p, 0.22, 0.62), l = part(p, 0.68, 0.86), fly = p > 0.22 && p < 0.86, j = p > 0.14 && p < 0.86 ? Math.sin(p * 900) * 2 : 0; $("sk").setAttribute("fill", mix([124, 220, 255], [21, 21, 58], part(p, 0.26, 0.5))); $("sr").style.opacity = part(p, 0.34, 0.5); $("sr").setAttribute("transform", `translate(0 ${s * 700})`);
    $("ea").setAttribute("transform", `translate(0 ${u * u * 900})`); $("mn").setAttribute("transform", `translate(0 ${(1 - l) * 620})`); $("mn").style.opacity = l > 0 ? 1 : 0; const y = p < 0.68 ? 446 - part(p, 0.22, 0.34) * 130 : 316 + l * 162; $("ro").setAttribute("transform", `translate(${310 + j} ${y}) rotate(${p < 0.68 ? part(p, 0.3, 0.5) * -14 : -14 + l * 14})`);
    $("fl").style.opacity = p > 0.16 && p < 0.86 ? 1 : 0; $("fl").setAttribute("transform", `translate(0 350) scale(1 ${0.5 + part(p, 0.18, 0.26) * 0.9 - l * 0.8 + Math.sin(p * 700) * 0.12}) translate(0 -350)`);
    let h = ""; const m = part(p, 0.15, 0.24), o = 1 - part(p, 0.28, 0.4); for (let i = 0; i < 9; i++) h += `<circle cx="${310 + (i - 4) * 46 * m}" cy="${474 - (i % 2) * 14 + u * u * 900}" r="${(16 + (i % 3) * 12) * m}" opacity="${o}"/>`; $("sm").innerHTML = h;
    $("cd").textContent = p < 0.07 ? "3" : p < 0.13 ? "2" : p < 0.19 ? "1" : "0"; $("cd").style.opacity = p < 0.24 ? 1 : 0; const f = part(p, 0.9, 0.96); $("fg").style.opacity = f > 0 ? 1 : 0; $("fg").setAttribute("transform", `translate(440 ${500 - (1 - f) * 90})`);
  }
  const AT = [0, 0.27, 0.52, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
