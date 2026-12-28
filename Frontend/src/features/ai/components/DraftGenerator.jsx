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
    <form onSubmit={handleSubmit} className="space-y-3">
      <Textarea
        id="situation"
        name="situation"
        label="What should the email say?"
        placeholder="Outlook is down. Tell my client Rahul I will reply in 3 hours."
        rows={3}
        maxLength={MAX_SITUATION_LENGTH}
        value={form.situation}
        onChange={handleChange}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Select id="tone" name="tone" label="Tone" options={DRAFT_TONES} value={form.tone} onChange={handleChange} />
        <Select id="language" name="language" label="Language" options={DRAFT_LANGUAGES} value={form.language} onChange={handleChange} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" variant="secondary" disabled={isGenerating}>
        {isGenerating ? 'Writing draft...' : 'Generate draft'}
      </Button>
    </form>
  );
}