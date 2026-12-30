// Why this file: it is the page for one document.

import { Link, useParams } from 'react-router'
import type { DocumentDetail } from '../../api/types'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import { formatBytes, formatDateTime } from '../../lib/format'
import { useDocument, usePdfLink } from './queries'
import { ProgressLine } from './ProgressLine'
import { StatusBadge } from './StatusBadge'
import { WhereIsMyData } from './WhereIsMyData'

/** One document: its progress, where its data is stored, its details and the PDF. */
export function DocumentPage() {
  const { id = '' } = useParams()
  const { data: document, error } = useDocument(id)

  return (
    <div className="space-y-4">
      <Link to="/documents" className="text-sm text-emerald-700 hover:underline">
        ← All documents
      </Link>
      {error && <Message kind="error">{error.message}</Message>}
      {!document && !error && <Loading />}
      {document && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold break-all">{document.fileName}</h1>
            <StatusBadge document={document} />
          </div>
          {document.error && <Message kind="error">{document.error}</Message>}
          <ProgressLine document={document} />
          <WhereIsMyData document={document} />
          <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
            <Details document={document} />
            <PdfPreview id={document.id} />
          </div>
        </>
      )}
    </div>
  )
}

function Details({ document }: { document: DocumentDetail }) {
  const rows = [
    ['ID', document.id],
    ['Pages', document.pageCount ?? '–'],
    ['Size', formatBytes(document.sizeBytes)],
    ['Uploaded', formatDateTime(document.uploadedAt)],
    ['Last change', formatDateTime(document.updatedAt)],
  ]
  return (
    <dl className="space-y-3 self-start rounded-lg border border-slate-200 bg-white p-4 text-sm">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium break-all">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function PdfPreview({ id }: { id: string }) {
  const { data: link, error } = usePdfLink(id)
  if (error) return <Message kind="error">{error.message}</Message>
  if (!link) return <Loading />
  return (
    <iframe
      title="PDF preview"
      src={link.url}
      className="h-[75vh] w-full rounded-lg border border-slate-200 bg-white"
    />
  )
}
