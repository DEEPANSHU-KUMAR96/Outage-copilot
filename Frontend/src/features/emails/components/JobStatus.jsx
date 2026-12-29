import { useEmailJob } from '../hook/useEmailJob';
import { JOB_STATE_VIEW, UNKNOWN_JOB_VIEW } from '../../../constants/email';

export default function JobStatus() {
  const { jobId, job } = useEmailJob();

  if (!jobId) return null;

  const view = (job && JOB_STATE_VIEW[job.state]) || UNKNOWN_JOB_VIEW;

  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs"
    >
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 shrink-0 rounded-full ${view.dot}`} />
        <p className={`font-medium ${view.color}`}>{view.label}</p>
      </div>
      {job?.attemptsMade > 1 && (
        <p className="text-zinc-400">Attempts so far: {job.attemptsMade}</p>
      )}
      {job?.failedReason && <p className="text-red-400">{job.failedReason}</p>}
    </div>
  );
}
