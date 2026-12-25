import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hook/useAuth';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const COPY = {
  login: { title: 'Log in', button: 'Log in', switchText: 'No account?', switchLink: '/register', switchLabel: 'Register' },
  register: { title: 'Create account', button: 'Register', switchText: 'Already registered?', switchLink: '/login', switchLabel: 'Log in' },
};

export default function AuthForm({ mode }) {
  const { isSubmitting, error, login, register, clearError } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const isRegister = mode === 'register';
  const copy = COPY[mode];

  // Don't show an old error that belongs to the other form
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isRegister) register(form);
    else login({ email: form.email, password: form.password });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-semibold text-gray-900">{copy.title}</h1>

      {isRegister && (
        <Input id="name" name="name" label="Name" value={form.name} onChange={handleChange} required />
      )}
      <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
      <Input id="password" name="password" type="password" label="Password" value={form.password} onChange={handleChange} minLength={8} required />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Please wait...' : copy.button}
      </Button>

      <p className="text-center text-sm text-gray-500">
        {copy.switchText}{' '}
        <Link to={copy.switchLink} className="text-indigo-600 hover:underline">
          {copy.switchLabel}
        </Link>
      </p>
    </form>
  );
}