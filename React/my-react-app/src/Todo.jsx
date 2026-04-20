import { useState } from "react";

function Todo() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");

  function addTask() {
    if (input === "") return;
    setTasks([...tasks, { text: input, done: false }]);
    setInput("");
  }

  function toggleTask(index) {
    const newTasks = [...tasks];      // copy array
    newTasks[index].done = !newTasks[index].done; // toggle
    setTasks(newTasks);
  }

  function deleteTask(index) {
    const newTasks = tasks.filter((_, i) => i !== index);
    setTasks(newTasks);
  }

  return (
    <div>
      <h2>Todo App</h2>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter task"
      />

      <button onClick={addTask}>Add</button>

      <ul>
        {tasks.map((task, index) => (
        <li key={index}>
          <span
            style={{
              marginLeft: "8px",
              textDecoration: task.done ? "line-through" : "none"
            }}
          >
            {task.text}
          </span>

          <button onClick={() => toggleTask(index)}>
            {task.done ? "Undo" : "Complete"}
          </button>

          <button onClick={() => deleteTask(index)}>X</button>
        </li>
        ))}
      </ul>
    </div>
  );
}

export default Todo;
