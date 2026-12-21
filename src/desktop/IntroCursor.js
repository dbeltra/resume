import React, { useEffect, useRef } from "react";

// After the boot screen on a bare davidbeltra.com: a pointer glides from the
// middle of the screen to the browser in the dock and clicks it. Touching the
// real mouse or a key clicks right away, so it never stands in anyone's way.
const IntroCursor = ({ onClick, onDone }) => {
  const el = useRef(null);
  useEffect(() => {
    const target = document.querySelector('[data-dock="browser"]');
    const r = target?.getBoundingClientRect();
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    let clicked = false;
    const click = () => {
      if (clicked) return;
      clicked = true;
      onClick();
      later(onDone, 350);
    };
    const skip = () => {
      if (clicked) return; // keep the fade-out's timer
      timers.forEach(clearTimeout);
      click();
    };
    if (!r) return skip();
    const p = el.current.style;
    later(() => {
      p.left = `${r.left + r.width / 2}px`;
      p.top = `${r.top + r.height / 2}px`;
    }, 400);
    later(() => (p.transform = "scale(0.8)"), 1500); // press
    later(() => {
      p.transform = "";
      click();
      p.opacity = "0";
    }, 1650);
    // mousemove fires once on load without a move in some browsers; wait it out
    later(
      () => window.addEventListener("mousemove", skip, { once: true }),
      300,
    );
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("mousemove", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <svg
      ref={el}
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={{ left: "50%", top: "45%" }}
      className="pointer-events-none fixed z-[10001] h-6 w-6 origin-top-left transition-[left,top,transform,opacity] duration-[1000ms,1000ms,150ms,300ms] ease-in-out"
    >
      <path
        d="M3 2 L3 19 L7.5 14.8 L10.5 21.5 L13.4 20.2 L10.5 13.6 L16.5 13.6 Z"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default IntroCursor;
