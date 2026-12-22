import AuthProvider from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'
import { Toaster } from 'react-hot-toast'

export default function App() {
  return <AuthProvider><AppRoutes /><Toaster /></AuthProvider>
}
