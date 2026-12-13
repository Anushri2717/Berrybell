const PATHS = {
  granola: '<circle cx="8" cy="14" r="3"/><circle cx="15" cy="12.5" r="3.5"/><circle cx="11" cy="8" r="2.5"/><path d="M4 19.5h16"/>',
  yogurt: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 11c0-2.5 1.8-4 4-4s4 1.5 4 4"/>',
  compote: '<path d="M11 12a1 1 0 1 0 2 0a2.5 2.5 0 1 0-5 0a4 4 0 1 0 8 0a5.5 5.5 0 1 0-11 0"/>',
  honey: '<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5a4.25 4.25 0 0 0 0 8.5z"/>',
  berry: '<path d="M12 8c3.5 0 6 2.2 6 5.5S15 21 12 21s-6-4.2-6-7.5S8.5 8 12 8z"/><path d="M9 4.5c1.2 1.5 4.8 1.5 6 0M12 8V3.5"/>',
  crunch: '<path d="M12 3l1.8 3.9 4.2.4-3.2 2.8 1 4.1L12 12l-3.8 2.2 1-4.1L6 7.3l4.2-.4z"/><path d="M4 19h16"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="7" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.8" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v4h4"/>',
};

/** 24×24 line icon, stroke 1.4. Paths are static, so inlining them is safe. */
export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
  );
}
