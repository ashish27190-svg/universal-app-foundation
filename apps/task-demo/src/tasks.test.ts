import { describe, expect, it } from 'vitest';
import type { RepositoryResult } from '@uaf/data';
import { TaskStore, type Task } from './tasks';
import { manifest, environment } from './manifest';

function value(result: RepositoryResult<Task>): Task {
  if (!result.ok) throw new Error(result.error.userMessage);
  return result.value;
}

describe('Task Desk foundation reuse', () => {
  it('opts out of backend dependencies explicitly', () => {
    expect(manifest.capabilities.authentication).toBe(false);
    expect(manifest.capabilities.sync).toBe(false);
    expect(manifest.capabilities.offline).toBe(false);
    expect(environment.VITE_UAF_ENVIRONMENT).toBe('development');
  });
  it('creates, edits and completes a task with shared revisions', async () => {
    const store = new TaskStore();
    const original = value(await store.add('  Sample task  '));
    expect(original.title).toBe('Sample task');
    const changed = value(await store.rename(original, 'Renamed'));
    const completed = value(await store.toggle(changed));
    expect(completed).toMatchObject({ title: 'Renamed', completed: true, revision: 3 });
    expect(await store.list()).toEqual([completed]);
  });
  it('rejects stale changes and preserves the newer version', async () => {
    const store = new TaskStore();
    const original = value(await store.add('Original'));
    const latest = value(await store.rename(original, 'Latest'));
    expect((await store.toggle(original)).ok).toBe(false);
    expect(await store.list()).toEqual([latest]);
  });
  it('soft deletes, blocks deleted editing and restores', async () => {
    const store = new TaskStore();
    const created = value(await store.add('Sample'));
    const deleted = value(await store.remove(created));
    expect(deleted.lifecycleState).toBe('deleted');
    expect((await store.rename(deleted, 'Forbidden')).ok).toBe(false);
    const restored = value(await store.restore(deleted));
    expect(restored).toMatchObject({ lifecycleState: 'active', revision: 3 });
  });
  it('rejects invalid input without saving and new sessions start empty', async () => {
    const store = new TaskStore();
    await expect(store.add('   ')).rejects.toThrow();
    await expect(store.add('x'.repeat(121))).rejects.toThrow();
    expect(await store.list()).toEqual([]);
    await store.add('Sample');
    expect(await new TaskStore().list()).toEqual([]);
  });
});
