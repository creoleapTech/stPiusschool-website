import HighlightsPage from '@/components/sections/highlights-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/highlights')({
  component: RouteComponent,
})

function RouteComponent() {
  return <>
  <HighlightsPage />
  </>
}
