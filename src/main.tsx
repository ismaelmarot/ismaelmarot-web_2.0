import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'
import { createClient } from '@/lib/supabase'
import { useAppStatus } from '@/hooks/useAppStatus'
import { MaintenanceScreen } from '@/components/MaintenanceScreen'

const SupabaseProvider = ({ children }: { children: React.ReactNode }) => {
  const supabase = createClient()
  const { enabled, loading } = useAppStatus({ slug: 'portfolio', supabase })

  if (loading) {
    return <div>Cargando estado...</div>
  }

  if (supabase && !enabled) {
    return <MaintenanceScreen slug="portfolio" supabase={supabase} />
  }

  return children
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SupabaseProvider>
      <App />
    </SupabaseProvider>
  </React.StrictMode>
)
