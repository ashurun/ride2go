import { Navigate } from 'react-router-dom'

export function HistoryPage(): JSX.Element {
  return <Navigate to="/my-rides" replace />
}
