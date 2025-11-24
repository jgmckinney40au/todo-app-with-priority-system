import React from "react";
import TodoItem from "./TodoItem";
import { Todo, PRIORITY_CONFIG, PriorityLevel } from "@/types/todo";

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updatePriority: (id: string, priority: PriorityLevel) => void;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  toggleTodo,
  deleteTodo,
  updatePriority,
}) => {
  if (!todos || todos.length === 0) {
    return (
      <p style={{ textAlign: "center", color: "gray" }}>
        No todos yet. Add one above!
      </p>
    );
  }

  // Enhanced sorting: completion status, then priority, then creation order
  const sortedTodos = [...todos].sort((a, b) => {
    // First by completion status
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // Then by priority (for active todos)
    if (!a.completed && !b.completed) {
      const priorityDiff = PRIORITY_CONFIG[a.priority].sortOrder - PRIORITY_CONFIG[b.priority].sortOrder;
      if (priorityDiff !== 0) return priorityDiff;
    }

    // Finally by order/creation time
    return a.order - b.order;
  });

  const activeTodos = sortedTodos.filter((t) => !t.completed);
  const completedTodos = sortedTodos.filter((t) => t.completed);

  return (
    <div>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {/* Active todos section */}
        {activeTodos.length > 0 && (
          <div>
            <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '8px' }}>
              Active Tasks ({activeTodos.length})
            </h3>
            {activeTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
                updatePriority={updatePriority}
              />
            ))}
          </div>
        )}

        {/* Completed todos section */}
        {completedTodos.length > 0 && (
          <div style={{ marginTop: activeTodos.length > 0 ? '24px' : '0' }}>
            <h3 style={{ fontSize: '16px', color: '#666', marginBottom: '8px' }}>
              Completed ({completedTodos.length})
            </h3>
            {completedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
                updatePriority={updatePriority}
              />
            ))}
          </div>
        )}
      </ul>

      {/* Priority Statistics */}
      {activeTodos.length > 0 && (
        <div style={{
          marginTop: '16px',
          fontSize: '12px',
          display: 'flex',
          gap: '12px',
          color: '#666'
        }}>
          {Object.entries(PRIORITY_CONFIG).map(([key, config]) => {
            const count = activeTodos.filter(t => t.priority === key).length;
            return count > 0 ? (
              <span key={key} style={{ color: config.color }}>
                {config.icon} {config.label}: {count}
              </span>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
};

export default TodoList;
