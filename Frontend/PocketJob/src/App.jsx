import { BrowserRouter } from 'react-router'
import AppRoutes from './app/AppRoutes.jsx'

export default function App({ session = null }) {
  return (
    <BrowserRouter>
      <AppRoutes session={session} />
    </BrowserRouter>
  )
}
