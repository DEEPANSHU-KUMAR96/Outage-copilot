import { useTelegram } from '../hook/useTelegram';
import Button from '../../../components/ui/Button';

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

export default function TelegramCard() {
  const { isConnected, link, isWorking, error, connect, cancel, disconnect } = useTelegram();

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold text-white">Telegram alerts</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Get a message the moment a monitored service goes down or recovers.
          </p>
        </div>

        {isConnected && (
          <span className="flex items-center gap-2 text-sm font-medium text-emerald-400" role="status">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Connected
          </span>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {isConnected === null && !error && <p className="text-sm text-zinc-500">Checking...</p>}

        {isConnected === false && !link && (
          <Button onClick={connect} disabled={isWorking}>
            {isWorking ? 'Creating link...' : 'Connect Telegram'}
          </Button>
        )}

        {isConnected === false && link && (
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-300">
              1. Open Telegram and press <span className="font-semibold text-white">Start</span>.
            </p>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-xl bg-[#F5B700] px-4 py-2 text-sm font-semibold text-black hover:opacity-90"
            >
              Open Telegram
            </a>
            <p className="text-xs text-zinc-500" role="status">
              Waiting for you to press Start. This link works once and expires at {formatTime(link.expiresAt)}.
            </p>
            <Button variant="secondary" onClick={cancel}>Cancel</Button>
          </div>
        )}

        {isConnected && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-zinc-400">
              Alerts for every monitored service come to your Telegram. Send /stop to the bot to pause them.
            </p>
            <Button variant="secondary" onClick={disconnect} disabled={isWorking}>
              {isWorking ? 'Disconnecting...' : 'Disconnect'}
            </Button>
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    </section>
  );
}