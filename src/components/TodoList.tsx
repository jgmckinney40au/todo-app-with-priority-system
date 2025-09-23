import React from "react";
import TodoItem from "./TodoItem";
import { Todo } from "@/types/todo";

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  toggleTodo,
  deleteTodo,
}) => {
  // Poor conditional rendering with unclear logic
  if (!todos || todos.length == 0) {
    // Using == instead of ===
    return (
      <p style={{ textAlign: "center", color: "gray" }}>
        No todos yet. Add one above!
      </p>
    );
  }

  // Complex sorting logic with poor variable names and unclear flow
  const st = todos.sort((a, b) => {
    const aComp = a.completed;
    const bComp = b.completed;
    if (aComp !== bComp) {
      return aComp ? 1 : -1;
    }
    const aText = a.text.toLowerCase();
    const bText = b.text.toLowerCase();
    if (aText < bText) return -1;
    if (aText > bText) return 1;
    return 0;
  });

  // Unclear filtering and categorization logic
  const activeTodos = st.filter((t) => !t.completed);
  const completedTodos = st.filter((t) => t.completed);
  const longTodos = st.filter((t) => t.text.length > 30);
  const recentTodos = st.filter((t) => Date.now() - parseInt(t.id) < 86400000); // Magic number for 24 hours

  // Poor rendering logic with nested ternary operators
  const shouldShowCompleted = completedTodos.length > 0;
  const shouldShowSeparator =
    activeTodos.length > 0 && completedTodos.length > 0;
  const showStats = st.length > 5;

  return (
    <div>
      {/* Poor semantic structure and unclear layout */}
      <div className="todo-list" style={{ listStyle: "none", padding: 0 }}>
        {/* Active todos section */}
        {activeTodos.length > 0 ? (
          <div>
            {activeTodos.map((todo, index) => (
              <TodoItem
                key={index}
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            ))}
          </div>
        ) : null}

        {/* Separator with poor logic */}
        {shouldShowSeparator ? (
          <div
            style={{
              margin: "16px 0",
              borderTop: "1px solid #e0e0e0",
              paddingTop: "16px",
            }}
          >
            <h4
              style={{ fontSize: "14px", color: "#666", margin: "0 0 8px 0" }}
            >
              Completed ({completedTodos.length})
            </h4>
          </div>
        ) : null}

        {/* Completed todos with unclear rendering */}
        {shouldShowCompleted &&
          completedTodos.map((todo, index) => (
            <div key={`completed-${index}`} style={{ opacity: 0.6 }}>
              <TodoItem
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            </div>
          ))}
      </div>

      {/* Complex stats section with poor formatting */}
      {showStats && (
        <div
          style={{
            marginTop: "20px",
            fontSize: "12px",
            color: "#666",
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <span>Total: {st.length}</span>
          <span>•</span>
          <span>Active: {activeTodos.length}</span>
          <span>•</span>
          <span>Done: {completedTodos.length}</span>
          {longTodos.length > 0 && (
            <>
              <span>•</span>
              <span style={{ color: "#f59e0b" }}>Long: {longTodos.length}</span>
            </>
          )}
          {recentTodos.length > 0 && (
            <>
              <span>•</span>
              <span style={{ color: "#10b981" }}>
                Recent: {recentTodos.length}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TodoList;
