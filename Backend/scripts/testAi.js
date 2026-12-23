import { summarizeIncident } from '../src/services/aiService.js';

const run = async () => {
  const summary = await summarizeIncident({
    incident: { serviceName: 'Outlook web', severity: 'down', lastError: 'Timeout' },
    services: [
      { name: 'Outlook web', status: 'down', lastError: 'Timeout' },
      { name: 'Outlook.com', status: 'up', lastError: null },
      { name: 'Microsoft login', status: 'up', lastError: null },
      { name: 'Microsoft Graph', status: 'up', lastError: null },
    ],
  });

  console.log(summary ?? 'No summary (key ya model check karo, upar ka WARN dekho)');
};

run();