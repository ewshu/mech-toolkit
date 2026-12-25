import { AUTHOR, GITHUB_URL, LINKEDIN_URL } from '@/lib/site'

// lucide's brand icons are deprecated, so these are the portfolio's SVG files.
// Drawn as a mask so the icon takes the theme's text color.
function SocialLink({ href, label, icon }) {
  const mask = `url(${import.meta.env.BASE_URL}logos/${icon}) center / contain no-repeat`
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="text-text transition-colors hover:text-ink"
    >
      <span className="block h-4 w-4 md:h-5 md:w-5 bg-current" style={{ mask, WebkitMask: mask }} />
    </a>
  )
}

export default function Footer() {
  return (
    <footer className="px-2 sm:px-4 pt-2 md:pt-3 mt-4 flex flex-col sm:flex-row items-center sm:justify-between gap-2 sm:gap-0">
      <div className="text-xs sm:text-sm text-sub text-center sm:text-left">
        <p>
          © {new Date().getFullYear()} {AUTHOR}
        </p>
        <p>For preliminary design. Verify against the governing standard before release.</p>
      </div>
      <div className="flex gap-3 sm:gap-4 sm:ml-4">
        <SocialLink href={GITHUB_URL} label="GitHub" icon="github.svg" />
        <SocialLink href={LINKEDIN_URL} label="LinkedIn" icon="linkedin.svg" />
      </div>
    </footer>
  )
}
