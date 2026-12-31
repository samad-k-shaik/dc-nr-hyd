// Why this file: it helps people who open an address that doesn't exist.

import { Link } from 'react-router'
import { Message } from './Message'

export function NotFoundPage() {
  return (
    <Message>
      This page doesn't exist.{' '}
      <Link to="/documents" className="text-emerald-700 underline">
        Go to Documents
      </Link>
    </Message>
  )
}
