import { useSendEmail } from '../hook/useSendEmail';
import { useAuth } from '../../auth/hook/useAuth';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';

const PLACEHOLDER_PATTERN = /\[[^\]]+\]/;

export default function EmailForm({ fields, onChange, onReset }) {
  const { user } = useAuth();
  const { isSending, error, send } = useSendEmail();
  const hasPlaceholder = PLACEHOLDER_PATTERN.test(fields.body);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await send({ to: fields.to, subject: fields.subject, text: fields.body });
    if (!result.error) onReset?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="to"
          name="to"
          type="email"
          label="To"
          placeholder="client@company.com"
          value={fields.to}
          onChange={onChange}
          required
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
            </svg>
          }
        />
        <Input
          id="subject"
          name="subject"
          label="Subject"
          placeholder="Quick update"
          value={fields.subject}
          onChange={onChange}
          required
        />
      </div>

      <Textarea
        id="body"
        name="body"
        label="Message"
        placeholder="Write your message or generate a draft on the left..."
        rows={6}
        value={fields.body}
        onChange={onChange}
        required
      />

      {hasPlaceholder && (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          Replace the [placeholder] text before sending.
        </p>
      )}
      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
        <p className="text-xs text-zinc-400">
          Replies will go to{' '}
          <span className="font-medium text-zinc-200">{user.email}</span>
        </p>

        <Button type="submit" disabled={isSending}>
          <span>{isSending ? 'Queuing...' : 'Send email'}</span>
          {!isSending && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          )}
        </Button>
      </div>
    </form>
  );
}
