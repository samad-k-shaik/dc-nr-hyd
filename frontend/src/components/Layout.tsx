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
      <header className="flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
        <img src="/favicon.svg" alt="" className="size-7" />
        <span className="hidden font-semibold sm:inline">Document Processing</span>
        <nav className="flex gap-1">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'rounded-md px-2 py-1.5 text-sm font-medium whitespace-nowrap sm:px-3',
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">
        <Outlet />
      </main>
    </>
  )
}
