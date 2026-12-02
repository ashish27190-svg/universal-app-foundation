import type { BaseEntity, EntityId, IsoDateTime, Revision, WorkspaceId } from '@uaf/core';
import { InMemoryRepository } from '@uaf/data';

export interface Task extends BaseEntity {
  readonly title: string;
  readonly completed: boolean;
}
export const workspace = 'synthetic-task-desk' as WorkspaceId;

function titleOf(value: string): string {
  const title = value.trim();
  if (!title || title.length > 120) throw new Error('Enter a task title of 1–120 characters.');
  return title;
}

export function context() {
  return { actorId: null, at: new Date().toISOString() as IsoDateTime };
}

export class TaskStore {
  private readonly repo = new InMemoryRepository<Task>();
  async add(value: string) {
    const title = titleOf(value);
    const { at } = context();
    return this.repo.create({
      id: crypto.randomUUID() as EntityId, workspaceId: workspace,
      title, completed: false, createdAt: at, updatedAt: at,
      createdBy: null, updatedBy: null, revision: 1 as Revision,
      lifecycleState: 'active', source: { type: 'manual' },
      dataQuality: 'complete', confidence: 'unknown', metadata: {},
    });
  }
  async rename(task: Task, title: string) {
    return this.repo.update({ ...this.request(task), patch: { title: titleOf(title) } });
  }
  toggle(task: Task) {
    return this.repo.update({ ...this.request(task), patch: { completed: !task.completed } });
  }
  remove(task: Task) { return this.repo.softDelete(this.request(task)); }
  restore(task: Task) { return this.repo.restore(this.request(task)); }
  async list(): Promise<readonly Task[]> {
    const result = await this.repo.list({ workspaceId: workspace, lifecycleStates: ['active', 'deleted'] });
    if (!result.ok) throw new Error(result.error.userMessage);
    return result.value;
  }
  private request(task: Task) {
    return { id: task.id, workspaceId: workspace, expectedRevision: task.revision, context: context() };
  }
}
