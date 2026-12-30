import { useQuery } from '@tanstack/react-query'
import { getDocument, getPdfLink, listDocuments } from '../../api/client'
import { isWorking } from './status'

// While the backend is working, ask again every 2 seconds, so the page updates by itself.
const ASK_AGAIN_MS = 2000

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
    refetchInterval: (query) => (query.state.data?.some(isWorking) ? ASK_AGAIN_MS : false),
  })
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ['documents', id],
    queryFn: () => getDocument(id),
    refetchInterval: (query) =>
      query.state.data && isWorking(query.state.data) ? ASK_AGAIN_MS : false,
  })
}

export function usePdfLink(id: string) {
  return useQuery({
    queryKey: ['documents', id, 'pdf-link'],
    queryFn: () => getPdfLink(id),
    // The link works for about 15 minutes. Get a new one when the page is opened again,
    // but don't reload the PDF while someone is reading it.
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
