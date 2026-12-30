// Why this file: it shows where each file of a document is stored.

import type { DocumentFiles, DocumentSummary } from '../../api/types'
import { Card } from '../../components/Card'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import { NotBuilt } from '../../components/NotBuilt'
import { PLACES, type Place } from '../../lib/places'
import { useDocumentFiles } from './queries'

/** Shows where each piece of this document is stored. The file paths come from the storage itself. */
export function WhereIsMyData({ document }: { document: DocumentSummary }) {
  const { data: files, error } = useDocumentFiles(document.id, document.updatedAt)

  return (
    <Card title="Where is my data?">
      {error && <Message kind="error">{error.message}</Message>}
      {!files && !error && <Loading />}
      {files && (
        <>
          <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {files.mode === 'fake' ? (
              <>
                <strong>Practice mode:</strong> the files are in this computer's memory, not in Google Cloud. They are
                lost when the app stops.
              </>
            ) : (
              <>
                <strong>Google Cloud:</strong> the files are in the bucket <code>{files.bucket}</code>.
              </>
            )}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Data</th>
                  <th className="py-2 pr-4 font-medium">Google service</th>
                  <th className="py-2 font-medium">Where it is now</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PLACES.map((place) => (
                  <tr key={place.data} className="align-top">
                    <td className="py-2 pr-4 font-medium">{place.data}</td>
                    <td className="py-2 pr-4 text-slate-600">{place.service}</td>
                    <td className="py-2">
                      <Where place={place} files={files} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}

function Where({ place, files }: { place: Place; files: DocumentFiles }) {
  if (!place.built) {
    return (
      <>
        {place.now && <p className="mb-1">{place.now}</p>}
        <NotBuilt task={place.task} />
      </>
    )
  }
  const { folder } = place
  const paths = folder ? files.paths.filter((path) => path.startsWith(folder)) : []
  if (paths.length === 0) return <span className="text-slate-500">No files</span>
  return (
    <ul className="space-y-1">
      {paths.map((path) => (
        <li key={path}>
          <code className="text-xs break-all">{files.mode === 'gcp' ? `gs://${files.bucket}/${path}` : path}</code>
        </li>
      ))}
    </ul>
  )
}
