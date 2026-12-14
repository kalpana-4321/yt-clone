const YouTubeLogo = ({ showRegion = true }) => (
  <span className="inline-flex items-center select-none">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28 20"
      className="h-5 w-7 flex-shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#FF0000"
        d="M27.4 3.1a3.5 3.5 0 0 0-2.46-2.47C22.77 0 14 0 14 0S5.23 0 3.06.63A3.5 3.5 0 0 0 .6 3.1C0 5.28 0 10 0 10s0 4.72.6 6.9a3.5 3.5 0 0 0 2.46 2.47C5.23 20 14 20 14 20s8.77 0 10.94-.63a3.5 3.5 0 0 0 2.46-2.47C28 14.72 28 10 28 10s0-4.72-.6-6.9Z"
      />
      <path fill="#FFFFFF" d="M11.2 14.3 18.5 10l-7.3-4.3v8.6Z" />
    </svg>
    <span className="ml-1 text-[19px] font-bold tracking-tighter text-yt-black leading-none">
      YouTube
    </span>
    {showRegion && (
      <span className="ml-0.5 -mt-3 text-[10px] font-medium text-yt-muted leading-none">
        NP
      </span>
    )}
  </span>
);

export default YouTubeLogo;
