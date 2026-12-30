import { QueryProvider } from '@shared/app/QueryProvider.jsx'
import { AppProvider } from '@shared/app/AppContext.jsx'
import { AppRouter } from './routes/AppRouter.jsx'
import { ToastStack } from '@shared/components/common/Toast.jsx'

export default function App() {
  return (
    <QueryProvider>
      <AppProvider>
        <AppRouter />
        <ToastStack />
      </AppProvider>
    </QueryProvider>
  )
}
