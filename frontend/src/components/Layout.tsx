// Why this file: it draws the top bar, so every page looks the same.

import clsx from 'clsx'
import { NavLink, Outlet } from 'react-router'

// The links in the top bar. A new feature adds one line here.
const LINKS = [
  { to: '/upload', label: 'Upload' },
  { to: '/documents', label: 'Documents' },
  { to: '/how-it-works', label: 'How it works' },
]

/** The frame around every page: the top bar, and the page below it. */
export function Layout() {
  return (
    <>
      <header className="flex h-14 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-6">
        <img src="/favicon.svg" alt="" className="size-7" />
        <span className="font-semibold">DocSure</span>
        <nav className="flex gap-1">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'rounded-md px-1.5 py-1.5 text-sm font-medium whitespace-nowrap sm:px-3',
                  isActive ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        {/* Says which project this is, so it isn't mixed up with another one. */}
        <span className="ml-auto hidden text-xs text-slate-500 sm:inline">Project: dc-nr-hyd</span>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">
        <Outlet />
      </main>
    </>
  )
}
