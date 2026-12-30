// Why this file: it shows how values are found on a page, with a made-up invoice.

import clsx from 'clsx'
import { useState } from 'react'
import { FIELDS, isSure } from './example'

const percent = (n: number) => `${n * 100}%`

/** A small made-up invoice. Choose a value to see where it was found on the page. */
export function ExtractorExample() {
  const [selected, setSelected] = useState(FIELDS[0].key)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative aspect-[4/5] w-full max-w-sm border border-slate-300 bg-white text-xs shadow-sm">
        <span className="absolute top-[18%] left-[8%] font-semibold">INVOICE</span>
        <span className="absolute top-[50%] right-[8%] left-[8%] border-y border-slate-200 py-3 text-slate-400">
          Line items: 2 rows
        </span>
        {FIELDS.map(({ key, label, value, confidence, box }) => (
          <div key={key}>
            {key !== 'vendor_name' && (
              <span
                className="absolute left-[8%] flex items-center text-slate-500"
                style={{ top: percent(box.y), height: percent(box.height) }}
              >
                {label}
              </span>
            )}
            <span
              className={clsx(
                'absolute flex items-center border-2 px-1 font-medium',
                isSure(confidence) ? 'border-emerald-500' : 'border-amber-500',
                selected === key && (isSure(confidence) ? 'bg-emerald-100' : 'bg-amber-100'),
              )}
              style={{ left: percent(box.x), top: percent(box.y), width: percent(box.width), height: percent(box.height) }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-sm text-slate-600">Choose a value to see its box on the page:</p>
        {FIELDS.map(({ key, label, value, confidence }) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            onClick={() => setSelected(key)}
            className={clsx(
              'block w-full rounded-lg border p-3 text-left text-sm',
              selected === key ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 hover:bg-slate-50',
            )}
          >
            <span className="flex justify-between gap-2">
              <span className="text-slate-500">{label}</span>
              <Confidence value={confidence} />
            </span>
            <span className="font-medium">{value}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The confidence in words and colour: green is sure, amber needs a person. */
export function Confidence({ value }: { value: number }) {
  const sure = isSure(value)
  return (
    <span className={clsx('text-xs font-medium', sure ? 'text-emerald-700' : 'text-amber-800')}>
      {Math.round(value * 100)}% · {sure ? 'sure' : 'a person must check'}
    </span>
  )
}
