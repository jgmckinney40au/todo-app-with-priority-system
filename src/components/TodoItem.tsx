import React from "react";
import { Todo } from "@/types/todo";

interface TodoItemProps {
  todo: Todo;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  toggleTodo,
  deleteTodo,
}) => {
  // Poor practice: inline event handlers
  const handleToggle = () => {
    console.log("Toggling todo:", todo.id); // Console.log in production
    toggleTodo(todo.id);
  };

  const handleDelete = () => {
    // No confirmation for destructive action
    deleteTodo(todo.id);
  };

  return (
    <li className="todo-item" style={{ display: "flex", alignItems: "center" }}>
      {/* Missing accessibility attributes */}
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed}
        onChange={handleToggle}
      />
      {/* Poor semantic structure */}
      <div
        className={`todo-text ${todo.completed ? "completed" : ""}`}
        onClick={handleToggle}
        style={{ cursor: "pointer", flex: 1 }}
      >
        {todo.text}
      </div>
      {/* Poor button accessibility */}
      <button
        className="delete-button"
        onClick={handleDelete}
        style={{ marginLeft: "10px" }}
      >
        ❌
      </button>
    </li>
  );
};

export default TodoItem;
