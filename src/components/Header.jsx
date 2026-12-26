import { ArrowUpRight } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import SegmentedControl from '@/components/SegmentedControl'
import ThemeSwitch from '@/components/ThemeSwitch'
import { AUTHOR, PORTFOLIO_URL, SITE_NAME } from '@/lib/site'
import { setUnitSystem, useUnitSystem } from '@/lib/unitSystem'

const navLinkClass = 'px-[10px] py-1.5 rounded-md text-[15px] text-sub hover:bg-hover transition-colors'

const unitSystems = [
  { value: 'metric', label: 'Metric' },
  { value: 'imperial', label: 'Imperial' },
]

// Shared by every page. `wide` matches the wider column of the calculator pages.
export default function Header({ wide = false }) {
  const unitSystem = useUnitSystem()

  return (
    <header className={`container mx-auto px-4 max-[760px]:px-7 ${wide ? '' : 'max-w-3xl'}`}>
      <div className={wide ? 'max-w-4xl mx-auto' : ''}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 pt-6 sm:pt-8 text-[15px] text-sub">
          <Link
            to="/"
            className="justify-self-start font-display text-[30px] max-[760px]:text-[26px] leading-tight text-ink hover:opacity-80 transition-opacity"
          >
            {SITE_NAME}
          </Link>
          <div className="justify-self-end flex">
            <ThemeSwitch />
          </div>
          <span>
            by{' '}
            <a href={PORTFOLIO_URL} className="hover:text-ink hover:underline underline-offset-4">
              {AUTHOR}
            </a>
          </span>
          <SegmentedControl
            label="Units"
            options={unitSystems}
            value={unitSystem}
            onChange={setUnitSystem}
            className="justify-self-end"
          />
        </div>
        <nav aria-label="Main" className="mt-4 pb-2 border-b border-line">
          {/* Pull the links left by their padding so the first one lines up with the name */}
          <div className="flex flex-wrap items-center gap-1 -ml-[10px]">
            <NavLink to="/" end className={navLinkClass}>
              Mechanical Solvers
            </NavLink>
            <NavLink to="/stack-up" className={navLinkClass}>
              Stack-up
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className={navLinkClass}>
              Portfolio
              <ArrowUpRight size={14} aria-hidden="true" className="ml-0.5 inline" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  )
}
