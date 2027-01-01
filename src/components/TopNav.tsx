import { useEffect, useState } from 'react';

/**
 * Ultra-quiet top navigation bar obeying the 3-zone contract.
 * Remains invisible during the opening Hero composition so the stark black
 * hero matches the editorial layout, then fades in softly as you dive deeper.
 */
export function TopNav() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.95);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-[3px] left-0 right-0 z-40 transition-all duration-500 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-3 pointer-events-none'
      }`}
    >
      <div className="mx-auto flex max-w-[1380px] items-center justify-center gap-8 px-5 py-3.5 sm:px-10 lg:px-14 bg-[#08050a]/75 backdrop-blur-md border-b border-white/[0.08]">
        {/* Concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex items-center gap-7 text-sm font-medium text-white/70"
        >
          <a
            href="#about"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            About
          </a>
          <a
            href="#skills"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Skills &amp; Projects
          </a>
          <a
            href="#contact"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}

export default TopNav;
