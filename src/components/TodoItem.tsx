import React, { useState, useCallback } from "react";
import { Todo, PRIORITY_CONFIG, PriorityLevel } from "@/types/todo";

interface TodoItemProps {
  todo: Todo;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updatePriority: (id: string, priority: PriorityLevel) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  toggleTodo,
  deleteTodo,
  updatePriority,
}) => {
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const priorityConfig = PRIORITY_CONFIG[todo.priority];

  const handleToggle = useCallback(() => {
    toggleTodo(todo.id);
  }, [todo.id, toggleTodo]);

  const handleDelete = useCallback(() => {
    deleteTodo(todo.id);
  }, [todo.id, deleteTodo]);

  const handlePriorityChange = useCallback((priority: PriorityLevel) => {
    updatePriority(todo.id, priority);
    setShowPriorityDropdown(false);
  }, [todo.id, updatePriority]);

  return (
    <li
      className="todo-item"
      style={{
        display: "flex",
        alignItems: "center",
        borderLeft: `4px solid ${priorityConfig.color}`,
        padding: '8px',
        marginBottom: '4px',
        backgroundColor: '#fafafa',
        opacity: todo.completed ? 0.6 : 1,
        transition: 'opacity 0.2s ease-in-out'
      }}
    >
      {/* Priority Selector */}
      <div style={{ position: 'relative', marginRight: '8px' }}>
        <button
          onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
          disabled={todo.completed}
          aria-label={`Current priority: ${priorityConfig.label}`}
          style={{
            background: 'none',
            border: 'none',
            cursor: todo.completed ? 'default' : 'pointer',
            padding: '4px',
            borderRadius: '4px',
            fontSize: '16px',
            opacity: todo.completed ? 0.5 : 1
          }}
        >
          {priorityConfig.icon}
        </button>

        {showPriorityDropdown && !todo.completed && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              background: 'white',
              border: '1px solid #e0e0e0',
              borderRadius: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 1000,
              minWidth: '120px'
            }}
          >
            {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
              <button
                key={key}
                onClick={() => handlePriorityChange(key as PriorityLevel)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: 'none',
                  background: key === todo.priority ? '#f3f4f6' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px'
                }}
              >
                <span>{config.icon}</span>
                <span>{config.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Checkbox */}
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed}
        onChange={handleToggle}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
      />

      {/* Task Text */}
      <div
        className={`todo-text ${todo.completed ? "completed" : ""}`}
        onClick={handleToggle}
        style={{
          cursor: "pointer",
          flex: 1,
          marginLeft: '8px',
          textDecoration: todo.completed ? 'line-through' : 'none'
        }}
      >
        {todo.text}
      </div>

      {/* Priority Label */}
      <span
        style={{
          fontSize: '12px',
          color: priorityConfig.color,
          marginLeft: '8px',
          fontWeight: 'bold'
        }}
      >
        {priorityConfig.label}
      </span>

      {/* Delete Button */}
      <button
        className="delete-button"
        onClick={handleDelete}
        aria-label={`Delete todo: ${todo.text}`}
        style={{ marginLeft: "10px" }}
      >
        ❌
      </button>
    </li>
  );
};

export default TodoItem;
