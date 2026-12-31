// Why this file: it lists every page and its address.

import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout'
import { NotFoundPage } from './components/NotFoundPage'
import { DocumentPage } from './features/documents/DocumentPage'
import { DocumentsPage } from './features/documents/DocumentsPage'
import { HowItWorksPage } from './features/how-it-works/HowItWorksPage'
import { UploadPage } from './features/upload/UploadPage'

// Every page and its address. A new feature adds one line here.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/documents" replace /> },
      { path: 'upload', element: <UploadPage /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'documents/:id', element: <DocumentPage /> },
      { path: 'how-it-works', element: <HowItWorksPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
