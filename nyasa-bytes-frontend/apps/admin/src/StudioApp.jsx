import { QueryProvider } from '@shared/app/QueryProvider.jsx'
import { AppProvider } from '@shared/app/AppContext.jsx'
import { StudioRouter } from './routes/StudioRouter.jsx'
import { ToastStack } from '@shared/components/common/Toast.jsx'
import { ConfirmModal } from '@shared/components/common/ConfirmModal.jsx'

export default function StudioApp() {
  return (
    <QueryProvider>
      <AppProvider>
        <StudioRouter />
        <ToastStack />
        <ConfirmModal />
      </AppProvider>
    </QueryProvider>
  )
}
