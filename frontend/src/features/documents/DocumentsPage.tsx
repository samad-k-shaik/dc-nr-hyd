// Why this file: it is the page with the list of documents.

import { Link } from 'react-router'
import { buttonClass } from '../../components/buttonClass'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import { formatBytes, formatDateTime } from '../../lib/format'
import { useDocuments } from './queries'
import { StatusBadge } from './StatusBadge'

/** The list of uploaded documents, newest first. */
export function DocumentsPage() {
  const { data: documents, error } = useDocuments()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Documents</h1>
        <Link to="/upload" className={buttonClass('primary')}>
          Upload a PDF
        </Link>
      </div>

      {error && <Message kind="error">{error.message}</Message>}
      {!documents && !error && <Loading />}
      {documents?.length === 0 && <Message>No documents yet. Upload a PDF to start.</Message>}

      {documents && documents.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                {['File', 'Status', 'Pages', 'Size', 'Uploaded'].map((title) => (
                  <th key={title} className="px-4 py-2 font-medium">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.map((document) => (
                <tr key={document.id}>
                  <td className="px-4 py-3">
                    <Link
                      to={`/documents/${document.id}`}
                      className="font-medium break-all text-emerald-700 hover:underline"
                    >
                      {document.fileName}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge document={document} />
                  </td>
                  <td className="px-4 py-3">{document.pageCount ?? '–'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatBytes(document.sizeBytes)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(document.uploadedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
