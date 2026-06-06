import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

// i am pointing to my backend url
var API = "https://todo-list-plsp.onrender.com/api/tasks";

function App() {
  var [tasks, setTasks] = useState([]);
  var [title, setTitle] = useState("");
  var [description, setDescription] = useState("");
  var [loading, setLoading] = useState(false);
  var [error, setError] = useState(null);

  // get all tasks when page loads
  useEffect(function() {
    fetchTasks();
  }, []);

  function fetchTasks() {
    setLoading(true);
    axios.get(API)
      .then(function(res) {
        setTasks(res.data);
        setLoading(false);
      })
      .catch(function(err) {
        setError("could not load tasks");
        setLoading(false);
      });
  }

  // add a new task
  function addTask() {
    if (title === "") {
      alert("please enter a title");
      return;
    }

    axios.post(API, { title: title, description: description })
      .then(function(res) {
        // add the new task to the list without refetching
        setTasks([...tasks, res.data]);
        setTitle("");
        setDescription("");
      })
      .catch(function(err) {
        setError("could not add task");
      });
  }

  // mark task as completed or not
  function toggleComplete(task) {
    axios.put(API + "/" + task._id, {
      title: task.title,
      description: task.description,
      completed: !task.completed
    })
      .then(function(res) {
        // update the task in the list
        setTasks(tasks.map(function(t) {
          if (t._id === task._id) {
            return res.data;
          }
          return t;
        }));
      })
      .catch(function(err) {
        setError("could not update task");
      });
  }

  // delete a task
  function deleteTask(id) {
    axios.delete(API + "/" + id)
      .then(function() {
        // remove the task from the list
        setTasks(tasks.filter(function(t) {
          return t._id !== id;
        }));
      })
      .catch(function(err) {
        setError("could not delete task");
      });
  }

  return (
    <div className="container">
      <h1>My Todo List</h1>

      {/* add task form */}
      <div className="form">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={function(e) { setTitle(e.target.value); }}
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={function(e) { setDescription(e.target.value); }}
        />
        <button onClick={addTask}>Add Task</button>
      </div>

      {/* show error if any */}
      {error && <p className="error">{error}</p>}

      {/* show loading */}
      {loading && <p className="loading">Loading tasks...</p>}

      {/* task list */}
      <div className="task-list">
        {tasks.length === 0 && !loading && (
          <p className="empty">No tasks yet. Add one above!</p>
        )}

        {tasks.map(function(task) {
          return (
            <div className={"task" + (task.completed ? " done" : "")} key={task._id}>
              <div className="task-info">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
              </div>
              <div className="task-btns">
                <button onClick={function() { toggleComplete(task); }}>
                  {task.completed ? "Undo" : "Done"}
                </button>
                <button className="del" onClick={function() { deleteTask(task._id); }}>
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;