// Why this file: it checks the requests we send and the error messages we show.

import { afterEach, expect, it, vi } from 'vitest'
import { getDocument, uploadDocument } from './client'

afterEach(() => vi.unstubAllGlobals())

function answerWith(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

it('sends the PDF in the form field called "file"', async () => {
  const fetchMock = answerWith(Response.json({ id: 'doc-1' }, { status: 201 }))
  await uploadDocument(new File(['%PDF'], 'bundle.pdf'))
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/documents')
  expect((init.body as FormData).get('file')).toBeInstanceOf(File)
})

it("shows the backend's own error message", async () => {
  answerWith(Response.json({ detail: 'Document not found' }, { status: 404 }))
  await expect(getDocument('missing')).rejects.toThrow('Document not found')
})

it('has a readable message when the answer is not JSON', async () => {
  answerWith(new Response('oops', { status: 500 }))
  await expect(getDocument('x')).rejects.toThrow('Something went wrong (error 500)')
})
