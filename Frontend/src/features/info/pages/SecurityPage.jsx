import InfoLayout from '../components/InfoLayout';

const SECURITY_PILLARS = [
  {
    title: 'Transport & Session Security',
    description:
      'All API traffic is encrypted in transit over TLS 1.2/1.3. Authentication relies on scoped session credentials with automatic expiration handling and strict CORS origin enforcement.',
  },
  {
    title: 'Credential & Password Protection',
    description:
      'Passwords are never stored or logged in plaintext. Account credentials are protected using industry-standard one-way cryptographic hashing before persistence.',
  },
  {
    title: 'Failover Email Isolation',
    description:
      'Backup emails dispatched during an Outlook outage are processed through isolated background job queues. Replies are routed directly to your verified account address via the Reply-To header.',
  },
  {
    title: 'AI Draft Privacy Controls',
    description:
      'Situations entered into the AI draft assistant are used solely to generate your requested message and are not used to train external foundation models.',
  },
];

export default function SecurityPage() {
  return (
    <InfoLayout
      eyebrow="Security"
      title="Built for Reliable, Secure Failover"
      subtitle="How Outage Copilot protects your credentials, monitoring telemetry, and backup email communications."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SECURITY_PILLARS.map((item) => (
          <section
            key={item.title}
            className="rounded-2xl border border-white/10 bg-[#111216]/90 p-5"
          >
            <h2 className="text-base font-semibold text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#111216]/90 p-5">
        <h2 className="text-base font-semibold text-white">Responsible Disclosure</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          If you discover a potential security issue in Outage Copilot, please report it responsibly
          to <span className="font-medium text-[#F5B700]">security@outagecopilot.com</span> with
          reproduction details so our team can investigate and remediate promptly.
        </p>
      </section>
    </InfoLayout>
  );
}
