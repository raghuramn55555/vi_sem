import { useState } from 'react';

function Todo() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');

  const addTask = () => {
    if (!input.trim()) return;
    setTasks([...tasks, { text: input, done: false }]);
    setInput('');
  };

  const toggleTask = (i) => {
    setTasks(tasks.map((t, idx) =>
      idx === i ? { ...t, done: !t.done } : t
    ));
  };

  const deleteTask = (i) => {
    setTasks(tasks.filter((_, idx) => idx !== i));
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto' }}>
      <h2>To-Do App</h2>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter task"
        style={{ padding: '6px', width: '70%' }}
      />
      <button onClick={addTask} style={{ marginLeft: '8px', padding: '6px 12px' }}>
        Add
      </button>
      <ul style={{ listStyle: 'none', padding: 0, marginTop: '16px' }}>
        {tasks.map((task, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
            <span
              onClick={() => toggleTask(i)}
              style={{
                flex: 1,
                cursor: 'pointer',
                textDecoration: task.done ? 'line-through' : 'none',
                color: task.done ? 'gray' : 'black',
              }}
            >
              {task.text}
            </span>
            <button onClick={() => deleteTask(i)} style={{ marginLeft: '8px', color: 'red' }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Todo;
