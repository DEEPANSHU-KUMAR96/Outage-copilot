import { useSendEmail } from "../hook/useSendEmail";
import { useAuth } from "../../auth/hook/useAuth";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";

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
    <form onSubmit={handleSubmit} className="space-y-3">
      <Input
        id="to"
        name="to"
        type="email"
        label="To"
        value={fields.to}
        onChange={onChange}
        required
      />
      <Input
        id="subject"
        name="subject"
        label="Subject"
        value={fields.subject}
        onChange={onChange}
        required
      />
      <Textarea
        id="body"
        name="body"
        label="Message"
        rows={8}
        value={fields.body}
        onChange={onChange}
        required
      />

      <p className="text-xs text-gray-500">
        Replies will go to{" "}
        <span className="font-medium text-gray-700">{user.email}</span>
      </p>

      <p className="text-xs text-gray-500">
        AI drafts can change small details. Read the message before you send it.
      </p>
      {hasPlaceholder && (
        <p className="text-xs text-amber-700">
          Replace the [placeholder] text before sending.
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={isSending}>
        {isSending ? "Queuing..." : "Send email"}
      </Button>
    </form>
  );
}
