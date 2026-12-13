/**
 * wobbly.js — Mục 2: Compiz-style wobbly window
 * Mass-spring-damper simulation on CSS transform
 * Toggle bật/tắt trong Settings
 */
const Wobbly = (() => {
  let enabled = true;
  let wrapper = null;
  let titlebar = null;

  // Spring parameters
  const STIFFNESS = 0.15;
  const DAMPING   = 0.85;
  const MAX_ANGLE = 3;    // Clamp degrees
  const MAX_SKEW  = 2;    // Clamp skew degrees

  // State
  let isDragging = false;
  let prevX = 0, prevY = 0;
  let velocityX = 0, velocityY = 0;
  let angleX = 0, angleY = 0;
  let skewX = 0, skewY = 0;
  let rafId = null;

  function init() {
    wrapper  = document.getElementById("wobblyWrapper");
    titlebar = document.querySelector(".titlebar");
    if (!wrapper || !titlebar) return;

    // Listen for window drag via titlebar mousedown
    titlebar.addEventListener("mousedown", onMouseDown);

    // Load saved preference
    const saved = localStorage.getItem("wobbly");
    enabled = saved !== "false";
    updateToggle();
  }

  function setEnabled(val) {
    enabled = val;
    localStorage.setItem("wobbly", val);
    updateToggle();
    if (!val) resetTransform();
  }

  function updateToggle() {
    const toggle = document.getElementById("toggleWobbly");
    if (toggle) toggle.classList.toggle("on", enabled);
  }

  function onMouseDown(e) {
    if (!enabled) return;
    if (e.target.closest(".titlebar-buttons")) return; // Không wobbly khi bấm nút

    isDragging = true;
    prevX = e.screenX;
    prevY = e.screenY;
    velocityX = velocityY = 0;
    wrapper.classList.add("wobbly-active");
    wrapper.classList.remove("wobbly-settling");

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);

    startAnimation();
  }

  function onMouseMove(e) {
    if (!isDragging) return;
    const dx = e.screenX - prevX;
    const dy = e.screenY - prevY;
    prevX = e.screenX;
    prevY = e.screenY;

    // Velocity từ chuyển động chuột
    velocityX += dx * 0.3;
    velocityY += dy * 0.3;
  }

  function onMouseUp() {
    isDragging = false;
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);

    // Settle back
    wrapper.classList.remove("wobbly-active");
    wrapper.classList.add("wobbly-settling");
    wrapper.addEventListener("transitionend", () => {
      wrapper.classList.remove("wobbly-settling");
      resetTransform();
    }, { once: true });
  }

  function startAnimation() {
    if (rafId) return;
    const tick = () => {
      if (!isDragging && Math.abs(velocityX) < 0.01 && Math.abs(velocityY) < 0.01
          && Math.abs(angleX) < 0.01 && Math.abs(angleY) < 0.01) {
        cancelAnimationFrame(rafId);
        rafId = null;
        resetTransform();
        return;
      }

      // Spring physics
      // Velocity → angle (tilt opposite to movement direction)
      angleY += (-velocityX * 0.1 - angleY) * STIFFNESS;
      angleX += (velocityY * 0.08 - angleX) * STIFFNESS;

      // Skew từ velocity
      skewX += (-velocityX * 0.05 - skewX) * STIFFNESS;
      skewY += (velocityY * 0.04 - skewY) * STIFFNESS;

      // Damping
      velocityX *= DAMPING;
      velocityY *= DAMPING;
      angleX *= DAMPING;
      angleY *= DAMPING;
      skewX *= DAMPING;
      skewY *= DAMPING;

      // Clamp
      angleX = clamp(angleX, -MAX_ANGLE, MAX_ANGLE);
      angleY = clamp(angleY, -MAX_ANGLE, MAX_ANGLE);
      skewX  = clamp(skewX,  -MAX_SKEW,  MAX_SKEW);
      skewY  = clamp(skewY,  -MAX_SKEW,  MAX_SKEW);

      // Apply transform
      wrapper.style.transform =
        `perspective(1200px) rotateX(${angleX.toFixed(3)}deg) rotateY(${angleY.toFixed(3)}deg) skew(${skewX.toFixed(3)}deg, ${skewY.toFixed(3)}deg)`;

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function resetTransform() {
    if (wrapper) wrapper.style.transform = "";
    angleX = angleY = skewX = skewY = velocityX = velocityY = 0;
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  return { init, setEnabled, isEnabled: () => enabled };
})();
