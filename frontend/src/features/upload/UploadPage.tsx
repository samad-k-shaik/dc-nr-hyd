// Why this file: it is the page where people send a PDF.

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { uploadDocument } from '../../api/client'
import { buttonClass } from '../../components/buttonClass'
import { Message } from '../../components/Message'
import { Spinner } from '../../components/Spinner'
import { formatBytes } from '../../lib/format'
import { validatePdf } from './validatePdf'

/** Choose one PDF and send it to the backend. */
export function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const upload = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (document) => {
      // The list has a new document, so ask the backend for it again.
      void queryClient.invalidateQueries({ queryKey: ['documents'], exact: true })
      void navigate(`/documents/${document.id}`)
    },
  })

  const problem = (file && validatePdf(file)) ?? upload.error?.message

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-semibold">Upload a PDF</h1>
      <Message>Use made-up documents only, such as samples/sample-bundle.pdf.</Message>

      <label className="block rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center focus-within:border-emerald-600">
        <span className="block text-sm font-medium">Choose a PDF, up to 20 MB</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={upload.isPending}
          className="mt-4 max-w-full text-sm"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            upload.reset() // Remove the error from the last try.
          }}
        />
        {file && <span className="mt-3 block text-xs text-slate-500">{formatBytes(file.size)}</span>}
      </label>

      {problem && <Message kind="error">{problem}</Message>}

      <button
        type="button"
        className={buttonClass('primary')}
        disabled={!file || validatePdf(file) !== null || upload.isPending}
        onClick={() => file && upload.mutate(file)}
      >
        {upload.isPending && <Spinner />}
        {upload.isPending ? 'Uploading…' : 'Upload'}
      </button>
    </div>
  )
}
