import InfoLayout from '../components/InfoLayout';

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you create an Outage Copilot account, we collect your name, email address, and encrypted authentication credentials. When you send an email through the backup SMTP relay, we process the recipient address, subject, message body, and delivery job status.',
  },
  {
    title: '2. How We Use Your Data',
    body: 'We use your information strictly to authenticate your session, monitor Microsoft 365 service availability, deliver outage alerts, generate AI email drafts on your request, and route backup emails with your Reply-To address.',
  },
  {
    title: '3. Data Retention & Minimisation',
    body: 'Service status metrics and incident logs are retained for operational visibility. Email queue metadata is kept only as long as required to track delivery state and retries. We never sell your personal data or email content to third parties.',
  },
  {
    title: '4. Your Rights & Contact',
    body: 'You may request access, correction, or deletion of your account data at any time by contacting our privacy team at privacy@outagecopilot.com.',
  },
];

export default function PrivacyPage() {
  return (
    <InfoLayout
      eyebrow="Privacy Policy"
      title="Your Data & Privacy"
      subtitle="Last updated: December 2026. Clear, transparent practices for how Outage Copilot handles your account and email data."
    >
      <div className="space-y-4">
        {PRIVACY_SECTIONS.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-white/10 bg-[#111216]/90 p-5"
          >
            <h2 className="text-base font-semibold text-white">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{section.body}</p>
          </section>
        ))}
      </div>
    </InfoLayout>
  );
}
