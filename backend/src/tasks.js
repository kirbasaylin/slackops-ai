const tasks = [];

export function createTask({ title, owner = "unassigned", severity = "medium", source = "SlackOps AI", due = "next business day" }) {
  const task = {
    id: `SO-${String(tasks.length + 1).padStart(4, "0")}`,
    title,
    owner,
    severity,
    source,
    due,
    status: "proposed",
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  return task;
}

export function listTasks() {
  return tasks;
}
