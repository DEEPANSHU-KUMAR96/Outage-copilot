import { useState } from 'react';
import { useDraft } from '../hook/useDraft';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Textarea from '../../../components/ui/Textarea';
import { DRAFT_TONES, DRAFT_LANGUAGES, MAX_SITUATION_LENGTH } from '../../../constants/email';

const INITIAL_FORM = { situation: '', tone: DRAFT_TONES[0], language: DRAFT_LANGUAGES[0] };

export default function DraftGenerator({ onDraft }) {
  const { isGenerating, error, generate } = useDraft();
  const [form, setForm] = useState(INITIAL_FORM);

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      onDraft(await generate(form));
    } catch {
      // The error message is shown from the store
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        id="situation"
        name="situation"
        label="What should the email say?"
        placeholder="Outlook is temporarily unavailable. Let the client know I will respond within 3 hours."
        rows={5}
        maxLength={MAX_SITUATION_LENGTH}
        value={form.situation}
        onChange={handleChange}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Select id="tone" name="tone" label="Tone" options={DRAFT_TONES} value={form.tone} onChange={handleChange} />
        <Select id="language" name="language" label="Language" options={DRAFT_LANGUAGES} value={form.language} onChange={handleChange} />
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </p>
      )}

      <Button type="submit" variant="secondary" disabled={isGenerating}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4 text-[#F5B700]" aria-hidden="true">
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
        </svg>
        <span>{isGenerating ? 'Writing draft...' : 'Generate draft'}</span>
      </Button>
    </form>
  );
}
