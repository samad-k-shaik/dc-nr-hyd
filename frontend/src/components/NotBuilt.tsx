// Why this file: it says honestly which parts don't exist yet.

/** Marks something a later task will build. */
export function NotBuilt({ task }: { task: string }) {
  return (
    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
      Not built yet · <span className="whitespace-nowrap">Task {task}</span>
    </span>
  )
}
