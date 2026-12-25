import { useAuth } from '../../auth/hook/useAuth';
import Button from '../../../components/ui/Button';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-4xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Outage Copilot</h1>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>{user.name}</span>
          <Button variant="secondary" onClick={logout}>Log out</Button>
        </div>
      </header>
      <p className="mt-6 text-gray-500">Status dashboard coming in the next feature.</p>
    </div>
  );
}