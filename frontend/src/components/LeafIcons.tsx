interface IconProps {
  className?: string
}

/** Smooth ovate lemon basil (Kemangi) leaf silhouette */
export function KemangiIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22.5 5.5C14.2 5.5 7.5 10.6 6.6 20.5C6.5 21.6 7.4 22.5 8.5 22.4C18.4 21.5 23.5 14.8 23.5 6.5C23.5 5.95 23.05 5.5 22.5 5.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 22.2C10.8 18.2 15.2 13.8 20.5 9.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M11.8 17.2C12.2 14.6 13.2 12.7 14.8 11.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14.8 15.4C16.8 15.1 18.6 14.1 20 12.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Deeply lobed, serrated celery (Seledri) compound leaf silhouette */
export function SeledriIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 23.5V10.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 11C11.5 10.6 10.2 8.2 11.2 5.8L12.6 7.1L14 4.5L15.4 7.1L16.8 5.8C17.8 8.2 16.5 10.6 14 11Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M14 16.2L9.8 14.2M9.8 14.2C7.4 14.5 5.4 12.8 5.2 10.4L7.2 11L7.6 8.8L9.4 10.4C10.8 11.2 11.2 13 9.8 14.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 16.2L18.2 14.2M18.2 14.2C20.6 14.5 22.6 12.8 22.8 10.4L20.8 11L20.4 8.8L18.6 10.4C17.2 11.2 16.8 13 18.2 14.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function UploadLeafIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      width="40"
      height="40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="7"
        width="32"
        height="26"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="14" cy="16" r="2.75" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M6.5 29L15.2 21.2C16.2 20.3 17.7 20.3 18.7 21.2L23.5 25.5L26.8 22.5C27.8 21.6 29.3 21.6 30.3 22.5L34.5 26.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AlertIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.75" />
      <path d="M10 6.2V10.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="13.6" r="1" fill="currentColor" />
    </svg>
  )
}
