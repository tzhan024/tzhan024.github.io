export function Icons() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="symbols" aria-hidden="true">
      <symbol id="icon-cv" viewBox="0 0 24 24">
        <path d="M5 3a1 1 0 0 1 1-1h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM14 2v6h5M9 12h6m-6 4h4" />
      </symbol>
      <symbol id="icon-email" viewBox="0 0 24 24">
        <rect x="2" y="4.5" width="20" height="15" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </symbol>
      <symbol id="icon-github" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          stroke="none"
          d="M12 .7A11.55 11.55 0 0 0 8.35 23.2c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.28 3.4.98.1-.76.41-1.28.74-1.57-2.58-.29-5.29-1.28-5.29-5.72 0-1.27.45-2.31 1.2-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.79.12 3.08.74.81 1.19 1.85 1.19 3.12 0 4.45-2.71 5.42-5.3 5.71.42.37.79 1.08.79 2.19v3.15c0 .31.21.67.8.56A11.55 11.55 0 0 0 12 .7Z"
        />
      </symbol>
      <symbol id="icon-scholar" viewBox="0 0 24 24">
        <path fill="currentColor" stroke="none" d="M12 1 0 10l5.1 4.4a7.25 7.25 0 0 1 13.8 0L24 10Z" />
        <circle cx="12" cy="16.5" r="6" stroke="none" fill="currentColor" />
      </symbol>
      <symbol id="icon-linkedin" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          stroke="none"
          fillRule="evenodd"
          d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2ZM5 9h3v10H5zm1.5-5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 1 0 0-3.5ZM10 9v10h3.1v-4.93c0-3.25 3.75-3.5 3.75 0V19H20v-5.8c0-5.34-5.14-5.12-6.9-2.87V9Z"
        />
      </symbol>
      <symbol id="icon-moon" viewBox="0 0 24 24">
        <path d="M20.8 14.1A9.1 9.1 0 0 1 9.9 3.2a9.1 9.1 0 1 0 10.9 10.9Z" />
      </symbol>
      <symbol id="icon-sun" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </symbol>
      <symbol id="icon-menu" viewBox="0 0 24 24">
        <path d="M2 7h20M2 17h20" />
      </symbol>
      <symbol id="icon-close" viewBox="0 0 24 24">
        <path d="M5 5l14 14M19 5 5 19" />
      </symbol>
      <symbol id="icon-copy" viewBox="0 0 24 24">
        <rect x="8" y="8" width="13" height="13" rx="2" />
        <path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1" />
      </symbol>
      <symbol id="icon-check" viewBox="0 0 24 24">
        <path d="m4 12 5 5L20 6" />
      </symbol>
      <symbol id="icon-link" viewBox="0 0 24 24">
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
      </symbol>
    </svg>
  )
}

export function Icon({ name }) {
  return (
    <svg aria-hidden="true">
      <use href={'#icon-' + name} />
    </svg>
  )
}
