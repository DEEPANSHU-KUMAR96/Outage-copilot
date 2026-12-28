import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmailStatus, selectJobId, selectJob } from '../state/emailSlice';
import { JOB_POLL_INTERVAL_MS, TERMINAL_JOB_STATES } from '../../../constants/email';

export const useEmailJob = () => {
  const dispatch = useDispatch();
  const jobId = useSelector(selectJobId);
  const job = useSelector(selectJob);

  const isFinished = Boolean(job) && TERMINAL_JOB_STATES.includes(job.state);

  useEffect(() => {
    if (!jobId || isFinished) return undefined;

    dispatch(fetchEmailStatus(jobId));
    const timer = setInterval(() => dispatch(fetchEmailStatus(jobId)), JOB_POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [jobId, isFinished, dispatch]);

  return { jobId, job };
};