import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './providers'
import { router } from './router'

/** Point de composition de l'application : providers globaux + routeur. */
export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
