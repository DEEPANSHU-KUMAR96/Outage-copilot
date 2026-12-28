import { useEmailJob } from '../hook/useEmailJob';
import { JOB_STATE_VIEW, UNKNOWN_JOB_VIEW } from '../../../constants/email';

export default function JobStatus() {
  const { jobId, job } = useEmailJob();

  if (!jobId) return null;

  const view = (job && JOB_STATE_VIEW[job.state]) || UNKNOWN_JOB_VIEW;

  return (
    <div role="status" className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
      <p className={`font-medium ${view.color}`}>{view.label}</p>
      {job?.attemptsMade > 1 && <p className="text-xs text-gray-500">Attempts so far: {job.attemptsMade}</p>}
      {job?.failedReason && <p className="mt-1 text-xs text-red-600">{job.failedReason}</p>}
    </div>
  );
}