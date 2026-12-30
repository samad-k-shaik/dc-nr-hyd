// Why this file: it explains the whole application to a new person.

import { Card } from '../../components/Card'
import { NotBuilt } from '../../components/NotBuilt'
import { PLACES } from '../../lib/places'
import { STEPS } from '../../lib/steps'
import { PAGES } from './example'
import { Confidence, ExtractorExample } from './ExtractorExample'

/** Explains the whole application, with a made-up Document AI example. */
export function HowItWorksPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">How it works</h1>

      <Card title="The steps">
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.name} className="rounded-lg border border-slate-200 p-3 text-sm">
              <p className="font-medium">
                {index + 1}. {step.name}
              </p>
              <p>{step.what}</p>
              <p className="mb-2 text-xs text-slate-500">{step.service}</p>
              <Built built={step.built} task={step.task} />
            </li>
          ))}
        </ol>
      </Card>

      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>Example, made-up values.</strong> Document AI is Google's service that reads documents. It is not
        connected yet, so the next three boxes show what it will do, not real results.
      </div>

      <Card title="Example 1: the classifier says what each page is">
        <ul className="grid gap-2 sm:grid-cols-3">
          {PAGES.map(({ page, label, confidence }) => (
            <li key={page} className="rounded-lg border border-slate-200 p-3 text-sm">
              <p className="text-slate-500">Page {page}</p>
              <p className="font-medium break-all">{label}</p>
              <Confidence value={confidence} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-600">
          A label is the vendor and the type of document. There are 5 vendors and 3 types, so there are 15 labels.
        </p>
      </Card>

      <Card title="Example 2: the extractor reads the values on page 1">
        <ExtractorExample />
      </Card>

      <Card title="Example 3: the 85% rule decides what happens next">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>85% or more: the value is sure.</li>
          <li>Below 85%: the extractor tries once more. If it is still unsure, a person must check it.</li>
          <li>
            Here the grand total is only 71% sure, so this document goes to a person. After they approve it, the
            values go to BigQuery.
          </li>
        </ul>
      </Card>

      <Card title="Where everything is stored">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                {['Data', 'Google service', 'Folder or table', 'Ready?'].map((title) => (
                  <th key={title} className="py-2 pr-4 font-medium">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PLACES.map((place) => (
                <tr key={place.data} className="align-top">
                  <td className="py-2 pr-4 font-medium">{place.data}</td>
                  <td className="py-2 pr-4">{place.service}</td>
                  <td className="py-2 pr-4 text-slate-600">{place.location}</td>
                  <td className="py-2">
                    <Built built={place.built} task={place.task} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Built({ built, task }: { built: boolean; task: string }) {
  if (!built) return <NotBuilt task={task} />
  return <span className="text-xs font-medium whitespace-nowrap text-emerald-700">✓ Built · Task {task}</span>
}
