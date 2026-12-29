import { useState } from 'react';
import DraftGenerator from '../../ai/components/DraftGenerator';
import EmailForm from './EmailForm';
import JobStatus from './JobStatus';

const EMPTY_FIELDS = { to: '', subject: '', body: '' };

export default function ComposePanel() {
  const [fields, setFields] = useState(EMPTY_FIELDS);

  const handleChange = (event) =>
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleDraft = ({ subject, body }) =>
    setFields((current) => ({ ...current, subject, body }));

  const handleReset = () => setFields(EMPTY_FIELDS);

  return (
    <div className="space-y-5">
      <DraftGenerator onDraft={handleDraft} />
      <div className="border-t border-gray-100 pt-5">
        <EmailForm fields={fields} onChange={handleChange} onReset={handleReset} />
      </div>
      <JobStatus />
    </div>
  );
}