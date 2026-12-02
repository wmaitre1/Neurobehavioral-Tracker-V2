import { HashRouter } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import { useApplyTheme } from '@/hooks/use-theme'
import { AppRoutes } from './routes'
import { UpdatePrompt } from './update-prompt'

/** Hash routing: GitHub Pages serves one file, so deep links never 404 on refresh. */
export function App() {
  useApplyTheme()
  return (
    <HashRouter>
      <AppRoutes />
      {/* Bottom-left sits over the sidebar footer, so toasts never cover the trial log's row actions or the Save bar. */}
      <Toaster position="bottom-left" closeButton />
      <UpdatePrompt />
    </HashRouter>
  )
}
