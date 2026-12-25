import { RouterProvider } from 'react-router-dom';
import { router } from '../routes/router';
import { useRestoreSession } from '../features/auth/hook/useRestoreSession';

export default function App() {
  useRestoreSession();

  return <RouterProvider router={router} />;
}