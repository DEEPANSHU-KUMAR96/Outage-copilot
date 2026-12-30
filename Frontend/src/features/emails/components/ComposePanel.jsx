import { useState } from 'react';
import DraftGenerator from '../../ai/components/DraftGenerator';
import EmailForm from './EmailForm';
import JobStatus from './JobStatus';

const EMPTY_FIELDS = { to: '', subject: '', body: '' };

export default function ComposePanel() {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [draftResetKey, setDraftResetKey] = useState(0);

  const handleChange = (event) =>
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleDraft = ({ subject, body }) =>
    setFields((current) => ({ ...current, subject, body }));

  const handleReset = () => {
    setFields(EMPTY_FIELDS);
    setDraftResetKey((key) => key + 1);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <DraftGenerator key={draftResetKey} onDraft={handleDraft} />
      </div>
      <div className="space-y-3 border-t border-white/[0.06] pt-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <EmailForm fields={fields} onChange={handleChange} onReset={handleReset} />
        <JobStatus />
      </div>
    </div>
  );
}
