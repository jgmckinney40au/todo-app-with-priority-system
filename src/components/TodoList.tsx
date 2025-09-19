import React, { useMemo } from "react";
import TodoItem from "./TodoItem";
import { Todo } from "@/types/todo";
import styles from "@/styles/TodoList.module.css";

// Constants
const LONG_TODO_LENGTH = 30;
const ONE_DAY_MS = 86400000;

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

interface TodoStatsProps {
  stats: {
    total: number;
    active: number;
    completed: number;
    long: number;
    recent: number;
  };
  showStats: boolean;
}

const TodoStats: React.FC<TodoStatsProps> = ({
  stats,
  showStats
}) => {
  if (!showStats) return null;
  
  return (
    <div className={styles.stats}>
      <span>Total: {stats.total}</span>
      <span className={styles.bullet}>•</span>
      <span>Active: {stats.active}</span>
      <span className={styles.bullet}>•</span>
      <span>Done: {stats.completed}</span>
      {stats.long > 0 && (
        <>
          <span className={styles.bullet}>•</span>
          <span className={styles.longTodos}>Long: {stats.long}</span>
        </>
      )}
      {stats.recent > 0 && (
        <>
          <span className={styles.bullet}>•</span>
          <span className={styles.recentTodos}>Recent: {stats.recent}</span>
        </>
      )}
    </div>
  );
};

const TodoList: React.FC<TodoListProps> = React.memo(({
  todos,
  toggleTodo,
  deleteTodo,
}) => {
  // Handle empty state
  if (!todos?.length) {
    return (
      <p className={styles.emptyState}>
        No todos yet. Add one above!
      </p>
    );
  }

  // Memoize sorted todos to prevent unnecessary re-sorting
  const sortedTodos = useMemo(() => {
    return [...todos].sort((a, b) => {
      // Sort by completion status first
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      // Then by text alphabetically
      return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
    });
  }, [todos]);

  // Memoize filtered lists to prevent unnecessary re-filtering
  const {
    activeTodos,
    completedTodos,
    longTodos,
    recentTodos,
  } = useMemo(() => {
    const now = Date.now();
    const active: Todo[] = [];
    const completed: Todo[] = [];
    const long: Todo[] = [];
    const recent: Todo[] = [];

    // Single pass through the sorted array for all filtering
    sortedTodos.forEach(todo => {
      if (todo.completed) {
        completed.push(todo);
      } else {
        active.push(todo);
      }
      
      if (todo.text.length > LONG_TODO_LENGTH) {
        long.push(todo);
      }
      
      if (now - parseInt(todo.id) < ONE_DAY_MS) {
        recent.push(todo);
      }
    });

    return {
      activeTodos: active,
      completedTodos: completed,
      longTodos: long,
      recentTodos: recent,
    };
  }, [sortedTodos]);

  // Memoize stats separately
  const stats = useMemo(() => ({
    total: sortedTodos.length,
    active: activeTodos.length,
    completed: completedTodos.length,
    long: longTodos.length,
    recent: recentTodos.length
  }), [sortedTodos.length, activeTodos.length, completedTodos.length, longTodos.length, recentTodos.length]);

  const showStats = stats.total > 5;
  const shouldShowSeparator = activeTodos.length > 0 && completedTodos.length > 0;

  return (
    <div className={styles.container}>
      <ul className={styles.todoList}>
        {/* Active todos section */}
        {activeTodos.length > 0 && (
          <li className={styles.todoSection}>
            {activeTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            ))}
          </li>
        )}

        {/* Separator */}
        {shouldShowSeparator && (
          <li className={styles.separator}>
            <h4 className={styles.completedHeader}>
              Completed ({completedTodos.length})
            </h4>
          </li>
        )}

        {/* Completed todos */}
        {completedTodos.length > 0 && (
          <li className={styles.completedSection}>
            {completedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            ))}
          </li>
        )}
      </ul>
      <TodoStats stats={stats} showStats={showStats} />
    </div>
  );
});

TodoList.displayName = 'TodoList';

export default TodoList;
