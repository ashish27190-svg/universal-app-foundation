import { useState, type FormEvent } from 'react';
import type { RepositoryResult } from '@uaf/data';
import { Button, Card, Header, LabeledTextInput, ListRow, StatusBadge } from '@uaf/ui';
import { manifest } from './manifest';
import { TaskStore, type Task } from './tasks';

export function App() {
  const [store] = useState(() => new TaskStore());
  const [tasks, setTasks] = useState<readonly Task[]>([]);
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = tasks.filter(t => t.lifecycleState === 'active');
  const deleted = tasks.filter(t => t.lifecycleState === 'deleted');

  async function mutate(action: () => Promise<RepositoryResult<Task>>, clear = false) {
    setBusy(true);
    setError('');
    try {
      const result = await action();
      if (!result.ok) throw new Error(result.error.userMessage);
      setTasks(await store.list());
      if (clear) { setTitle(''); setEditing(null); }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Task could not be changed.');
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void mutate(() => editing ? store.rename(editing, title) : store.add(title), true);
  }

  return (
    <main className="task-shell">
      <Header title={manifest.app.name} subtitle="UAF second-app demonstration" />
      <Card className="task-card">
        <StatusBadge tone="warning">Synthetic session only</StatusBadge>
        <p>Use sample tasks only. Refreshing the page clears them. No login, storage, sync or cloud service is connected.</p>
        <form onSubmit={submit} className="task-form">
          <LabeledTextInput label="Task title" value={title} maxLength={120} required disabled={busy} onChange={event => setTitle(event.target.value)} />
          <div className="task-actions">
            <Button type="submit" disabled={busy || !title.trim()}>{editing ? 'Save title' : 'Add task'}</Button>
            {editing ? <Button variant="secondary" disabled={busy} onClick={() => { setEditing(null); setTitle(''); }}>Cancel</Button> : null}
          </div>
        </form>
        {error ? <p role="alert">{error}</p> : null}
      </Card>
      <section aria-labelledby="active-tasks">
        <h2 id="active-tasks">Tasks</h2>
        <p role="status">{active.filter(t => t.completed).length} of {active.length} completed</p>
        {active.length === 0 ? <p>No tasks yet.</p> : active.map(task => (
          <Card key={task.id} role="group" aria-label={task.title} className="task-card">
            <ListRow title={task.title} subtitle={'Revision ' + String(task.revision)} trailing={<StatusBadge tone={task.completed ? 'success' : 'neutral'}>{task.completed ? 'Completed' : 'Open'}</StatusBadge>} />
            <div className="task-actions">
              <Button size="sm" variant="secondary" disabled={busy || !!editing} onClick={() => void mutate(() => store.toggle(task))}>{task.completed ? 'Reopen' : 'Complete'}</Button>
              <Button size="sm" variant="secondary" disabled={busy || !!editing} onClick={() => { setEditing(task); setTitle(task.title); }}>Edit</Button>
              <Button size="sm" variant="danger" disabled={busy || !!editing} onClick={() => void mutate(() => store.remove(task))}>Delete</Button>
            </div>
          </Card>
        ))}
      </section>
      <section aria-labelledby="deleted-tasks">
        <h2 id="deleted-tasks">Recently deleted</h2>
        {deleted.length === 0 ? <p>Nothing deleted.</p> : deleted.map(task => (
          <Card key={task.id} role="group" aria-label={task.title + ' deleted'} className="task-card">
            <ListRow title={task.title} trailing={<Button size="sm" disabled={busy || !!editing} onClick={() => void mutate(() => store.restore(task))}>Restore</Button>} />
          </Card>
        ))}
      </section>
    </main>
  );
}
