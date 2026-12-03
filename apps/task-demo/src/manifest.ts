import { defineAppManifest, parseRuntimeEnvironment } from '@uaf/config';

export const manifest = defineAppManifest({
  app: { id: 'task-desk', name: 'Task Desk', version: '0.1.0', description: 'Synthetic session-only UAF reuse proof.' },
  capabilities: {},
  domains: [{ id: 'tasks', version: '0.1.0' }],
  theme: { id: 'task-desk', defaultMode: 'system' },
});

export const environment = parseRuntimeEnvironment(manifest, {});
