import { QueryProvider } from './app/QueryProvider.jsx'
import { AppProvider } from './app/AppContext.jsx'
import { AppRouter } from './routes/AppRouter.jsx'
import { ToastStack } from './components/common/Toast.jsx'
import { ConfirmModal } from './components/common/ConfirmModal.jsx'

export default function App() {
  return (
    <QueryProvider>
      <AppProvider>
        <AppRouter />
        <ToastStack />
        <ConfirmModal />
      </AppProvider>
    </QueryProvider>
  )
}
