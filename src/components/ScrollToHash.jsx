import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scrolls to hash targets when navigating from legal pages to /#section. */
export default function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const maxTries = 24;

    const tick = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (tries < maxTries) {
        tries += 1;
        window.requestAnimationFrame(tick);
      }
    };

    tick();
  }, [pathname, hash]);

  return null;
}