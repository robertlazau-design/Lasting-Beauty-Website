import { FACEBOOK_URL } from '../contact';

/** Facebook icon link. Renders nothing until FACEBOOK_URL is set in contact.ts. */
export function FacebookLink({
  className,
  iconClassName = 'w-4 h-4',
  label,
}: {
  className?: string;
  iconClassName?: string;
  label?: string;
}) {
  if (!FACEBOOK_URL) return null;
  return (
    <a
      href={FACEBOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label ? undefined : 'Lasting Beauty on Facebook'}
      title="Lasting Beauty on Facebook"
      className={className}
    >
      <svg className={iconClassName} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.099 24 12.073z" />
      </svg>
      {label && <span>{label}</span>}
    </a>
  );
}
