export default function LiveBadge({ isConnected }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-400" role="status">
      <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-amber-500'}`} />
      {isConnected ? 'Live' : 'Reconnecting...'}
    </span>
  );
}