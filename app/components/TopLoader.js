"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function TopLoader() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef(null);
  const prev = useRef(pathname);

  useEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;

    setVisible(true);
    setProgress(0);

    let p = 0;
    timer.current = setInterval(() => {
      p += Math.random() * 18;
      if (p >= 90) { clearInterval(timer.current); p = 90; }
      setProgress(p);
    }, 120);

    const finish = setTimeout(() => {
      clearInterval(timer.current);
      setProgress(100);
      setTimeout(() => setVisible(false), 300);
    }, 600);

    return () => { clearInterval(timer.current); clearTimeout(finish); };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, height: 3,
      zIndex: 9999, background: "var(--border-subtle)",
    }}>
      <div style={{
        height: "100%",
        width: `${progress}%`,
        background: "var(--accent-gradient)",
        transition: "width 0.12s ease",
        borderRadius: "0 2px 2px 0",
        boxShadow: "0 0 8px var(--accent)",
      }} />
    </div>
  );
}
