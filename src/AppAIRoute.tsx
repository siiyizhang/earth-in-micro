import { lazy, Suspense } from 'react'

const AppAI = lazy(() => import('./AppAI'))

export default function AppAIRoute() {
  return <Suspense fallback={<div role="status" style={{ padding: 40, color: '#0abfbc' }}>Loading Ureka AI…</div>}><AppAI /></Suspense>
}
