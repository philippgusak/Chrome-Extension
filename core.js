export const defaults = () => ({
  timer: { status: 'ready', duration: 25, remaining: 1500000, end: null, session: null },
  notes: { text: '', revision: 0 }, tasks: [], preferences: { notifications: true, section: 'timer', name: '' }
});
export function validTasks(tasks) {
  if (!Array.isArray(tasks)) return [];
  return tasks.filter(task => typeof task?.id === 'string' && task.id &&
    typeof task.title === 'string' && task.title.trim() && typeof task.done === 'boolean');
}

export function remaining(timer, now = Date.now()) {
  return timer.status === 'running' ? Math.max(0, timer.end - now) : timer.remaining;
}
export function apply(state, action, now = Date.now()) {
  const s = structuredClone(state), t = s.timer;
  const title = value => {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 200) throw Error('Enter a task between 1 and 200 characters.');
    return value.trim();
  };
  switch (action.type) {
    case 'name': {
      const name = typeof action.value === 'string' ? action.value.trim() : '';
      if (!name || name.length > 50 || /[\u0000-\u001f\u007f]/.test(name)) throw Error('Enter a name between 1 and 50 characters.');
      s.preferences.name = name; break;
    }
    case 'duration':
      if (t.status !== 'ready' && t.status !== 'completed') throw Error('Reset the timer before changing its duration.');
      if (!Number.isInteger(action.value) || action.value < 1 || action.value > 120) throw Error('Choose a whole number from 1 to 120 minutes.');
      Object.assign(t, {duration: action.value, remaining: action.value * 60000, status: 'ready', end: null}); break;
    case 'start':
      if (t.status === 'running') break;
      if (t.status === 'paused') throw Error('Use Resume to continue your session.');
      if (action.duration !== undefined) {
        if (!Number.isInteger(action.duration) || action.duration < 1 || action.duration > 120)
          throw Error('Choose a whole number from 1 to 120 minutes.');
        t.duration = action.duration;
      }
      Object.assign(t, {status: 'running', remaining: t.duration * 60000, end: now + t.duration * 60000, session: action.id}); break;
    case 'pause':
      if (t.status === 'running') Object.assign(t, {remaining: remaining(t, now), end: null, status: 'paused'}); break;
    case 'resume':
      if (t.status === 'paused') Object.assign(t, {status: 'running', end: now + t.remaining}); break;
    case 'reset': Object.assign(t, {status: 'ready', remaining: t.duration * 60000, end: null, session: null}); break;
    case 'notes':
      if (action.revision !== s.notes.revision) throw Error('Notes changed in another view. Copy your draft, then load the saved version before editing again.');
      if (action.previousText !== undefined && action.previousText !== s.notes.text) throw Error('Notes changed in another view. Copy your draft, then load the saved version.');
      if (typeof action.text !== 'string' || action.text.length > 10000) throw Error('Notes can contain up to 10,000 characters.');
      s.notes = {text: action.text, revision: s.notes.revision + 1}; break;
    case 'add':
      if (s.tasks.length >= 200) throw Error('You have reached 200 tasks. Delete a task to add another.');
      s.tasks.unshift({id: action.id, title: title(action.title), done: false}); break;
    case 'edit': case 'toggle': case 'delete': {
      const task = s.tasks.find(x => x.id === action.id);
      if (!task) throw Error('This task was removed in another view.');
      if (action.type === 'edit') {
        if (task.title !== action.previous) throw Error('This task changed in another view. Cancel and edit the latest version.');
        task.title = title(action.title);
      }
      if (action.type === 'toggle') task.done = !!action.done;
      if (action.type === 'delete') s.tasks = s.tasks.filter(x => x.id !== action.id);
      break;
    }
    case 'clearCompleted': s.tasks = s.tasks.filter(x => !x.done); break;
    case 'notifications': s.preferences.notifications = !!action.value; break;
    case 'section':
      if (!['timer','notes','tasks'].includes(action.value)) throw Error('Unknown section.');
      s.preferences.section = action.value; break;
    default: throw Error('Unknown action.');
  }
  return s;
}
