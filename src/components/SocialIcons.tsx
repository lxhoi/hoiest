// lucide-react no longer ships brand icons, so these follow its 24px outline style.
function Outline({children}: {children: React.ReactNode}) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const InstagramIcon = () => (
  <Outline>
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <path d="M17.3 6.7h.01" />
  </Outline>
);

export const FacebookIcon = () => (
  <Outline>
    <path d="M18 2.5h-3a5 5 0 0 0-5 5v3H7v4h3v7h4v-7h3l1-4h-4v-3a1 1 0 0 1 1-1h3z" />
  </Outline>
);

export const TiktokIcon = () => (
  <Outline>
    <path d="M9.5 10.5a5.5 5.5 0 1 0 5.5 5.5V8.6a7.5 7.5 0 0 0 5 1.9V7a5 5 0 0 1-5-4.5h-3.5V16a2 2 0 1 1-2-2z" />
  </Outline>
);

export const YoutubeIcon = () => (
  <Outline>
    <rect x="2" y="4.5" width="20" height="15" rx="4.5" />
    <path d="m10 9 5 3-5 3z" />
  </Outline>
);

export const ZaloIcon = () => (
  <Outline>
    <path d="M8 2.5h8A5.5 5.5 0 0 1 21.5 8v8a5.5 5.5 0 0 1-5.5 5.5H3.8c1-.9 1.3-1.9 1-3A5.5 5.5 0 0 1 2.5 14V8A5.5 5.5 0 0 1 8 2.5z" />
    <path d="M8.8 8.2h6.4l-6.4 7.6h6.4" />
  </Outline>
);
