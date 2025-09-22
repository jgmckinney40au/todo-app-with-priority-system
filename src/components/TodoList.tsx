import React, { useMemo, useState } from "react";
import TodoItem from "./TodoItem";
import { Todo, DEFAULT_CATEGORIES } from "@/types/todo";
import styles from "@/styles/TodoList.module.css";

// Constants
const LONG_TODO_LENGTH = 30;
const ONE_DAY_MS = 86400000;

// View modes for the todo list
type ViewMode = 'default' | 'byCategory' | 'byPriority' | 'byDueDate';

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

interface CategoryGroupProps {
  category: string;
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

interface PriorityGroupProps {
  priority: string;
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

// Component to display todos grouped by category
const CategoryGroup: React.FC<CategoryGroupProps> = ({
  category,
  todos,
  toggleTodo,
  deleteTodo
}) => {
  if (!todos.length) return null;

  // Get color based on category
  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      Work: '#4285F4',      // Blue
      Personal: '#EA4335',  // Red
      Health: '#34A853',    // Green
      Shopping: '#FBBC05',  // Yellow
      Finance: '#673AB7',   // Purple
      Education: '#FF9800', // Orange
      Home: '#795548',      // Brown
      Other: '#9E9E9E'      // Grey
    };
    
    return colorMap[category] || '#9E9E9E';
  };

  const categoryColor = getCategoryColor(category);
  
  return (
    <div className={styles.categoryGroup} style={{ marginBottom: '20px' }}>
      <h3 style={{ 
        color: categoryColor, 
        borderBottom: `2px solid ${categoryColor}`,
        paddingBottom: '5px',
        marginBottom: '10px'
      }}>
        {category} ({todos.length})
      </h3>
      <ul className={styles.todoList}>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            toggleTodo={toggleTodo}
            deleteTodo={deleteTodo}
          />
        ))}
      </ul>
    </div>
  );
};

// Component to display todos grouped by priority
const PriorityGroup: React.FC<PriorityGroupProps> = ({
  priority,
  todos,
  toggleTodo,
  deleteTodo
}) => {
  if (!todos.length) return null;

  // Get color and label based on priority
  const getPriorityInfo = (priority: string) => {
    const infoMap: Record<string, { color: string, label: string }> = {
      high: { color: '#E53935', label: 'High Priority' },
      medium: { color: '#FB8C00', label: 'Medium Priority' },
      low: { color: '#43A047', label: 'Low Priority' },
      undefined: { color: '#9E9E9E', label: 'No Priority' }
    };
    
    return infoMap[priority] || infoMap.undefined;
  };

  const { color, label } = getPriorityInfo(priority);
  
  return (
    <div className={styles.priorityGroup} style={{ marginBottom: '20px' }}>
      <h3 style={{ 
        color: color, 
        borderBottom: `2px solid ${color}`,
        paddingBottom: '5px',
        marginBottom: '10px'
      }}>
        {label} ({todos.length})
      </h3>
      <ul className={styles.todoList}>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            toggleTodo={toggleTodo}
            deleteTodo={deleteTodo}
          />
        ))}
      </ul>
    </div>
  );
};

const TodoList = React.memo(({
  todos,
  toggleTodo,
  deleteTodo,
}: TodoListProps) => {
  const [viewMode, setViewMode] = useState<ViewMode>('default');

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
    return [...todos];
  }, [todos]);

  // Memoize filtered and grouped lists
  const {
    activeTodos,
    completedTodos,
    longTodos,
    recentTodos,
    todosByCategory,
    todosByPriority,
    todosByDueDate
  } = useMemo(() => {
    const now = Date.now();
    const active: Todo[] = [];
    const completed: Todo[] = [];
    const long: Todo[] = [];
    const recent: Todo[] = [];
    
    // Initialize category groups
    const byCategory: Record<string, Todo[]> = {};
    DEFAULT_CATEGORIES.forEach(category => {
      byCategory[category] = [];
    });
    byCategory['Other'] = [];
    
    // Initialize priority groups
    const byPriority: Record<string, Todo[]> = {
      high: [],
      medium: [],
      low: [],
      undefined: []
    };
    
    // Initialize due date groups
    const byDueDate: Record<string, Todo[]> = {
      overdue: [],
      today: [],
      tomorrow: [],
      thisWeek: [],
      later: [],
      noDueDate: []
    };
    
    // Get today's date at midnight for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get tomorrow's date
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get end of week date
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));

    // Single pass through the sorted array for all filtering and grouping
    sortedTodos.forEach(todo => {
      // Active vs completed
      if (todo.completed) {
        completed.push(todo);
      } else {
        active.push(todo);
      }
      
      // Long todos
      if (todo.text.length > LONG_TODO_LENGTH) {
        long.push(todo);
      }
      
      // Recent todos
      if (now - parseInt(todo.id) < ONE_DAY_MS) {
        recent.push(todo);
      }
      
      // Group by category
      const category = todo.category || 'Other';
      if (byCategory[category]) {
        byCategory[category].push(todo);
      } else {
        byCategory['Other'].push(todo);
      }
      
      // Group by priority
      const priority = todo.priority || 'undefined';
      byPriority[priority].push(todo);
      
      // Group by due date
      if (!todo.dueDate) {
        byDueDate.noDueDate.push(todo);
      } else {
        const dueDate = new Date(todo.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        
        if (dueDate < today) {
          byDueDate.overdue.push(todo);
        } else if (dueDate.getTime() === today.getTime()) {
          byDueDate.today.push(todo);
        } else if (dueDate.getTime() === tomorrow.getTime()) {
          byDueDate.tomorrow.push(todo);
        } else if (dueDate <= endOfWeek) {
          byDueDate.thisWeek.push(todo);
        } else {
          byDueDate.later.push(todo);
        }
      }
    });

    return {
      activeTodos: active,
      completedTodos: completed,
      longTodos: long,
      recentTodos: recent,
      todosByCategory: byCategory,
      todosByPriority: byPriority,
      todosByDueDate: byDueDate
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

  // View mode toggle styles
  const viewToggleStyle = {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px',
    gap: '10px'
  };
  
  const viewButtonStyle = (isActive: boolean) => ({
    padding: '8px 16px',
    backgroundColor: isActive ? '#4CAF50' : '#f1f1f1',
    color: isActive ? 'white' : 'black',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  });

  // Render different views based on viewMode
  const renderTodosByView = () => {
    switch (viewMode) {
      case 'byCategory':
        return (
          <div className={styles.categoryView}>
            {DEFAULT_CATEGORIES.map(category => (
              <CategoryGroup
                key={category}
                category={category}
                todos={todosByCategory[category].filter(todo => !todo.completed)}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            ))}
            {todosByCategory['Other'].length > 0 && (
              <CategoryGroup
                key="Other"
                category="Other"
                todos={todosByCategory['Other'].filter(todo => !todo.completed)}
                toggleTodo={toggleTodo}
                deleteTodo={deleteTodo}
              />
            )}
            
            {/* Completed todos section */}
            {completedTodos.length > 0 && (
              <div className={styles.completedSection}>
                <h3 className={styles.completedHeader}>
                  Completed ({completedTodos.length})
                </h3>
                <ul className={styles.todoList}>
                  {completedTodos.map((todo) => (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      toggleTodo={toggleTodo}
                      deleteTodo={deleteTodo}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
        
      case 'byPriority':
        return (
          <div className={styles.priorityView}>
            {/* High priority */}
            <PriorityGroup
              priority="high"
              todos={todosByPriority.high.filter(todo => !todo.completed)}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
            />
            
            {/* Medium priority */}
            <PriorityGroup
              priority="medium"
              todos={todosByPriority.medium.filter(todo => !todo.completed)}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
            />
            
            {/* Low priority */}
            <PriorityGroup
              priority="low"
              todos={todosByPriority.low.filter(todo => !todo.completed)}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
            />
            
            {/* No priority */}
            <PriorityGroup
              priority="undefined"
              todos={todosByPriority.undefined.filter(todo => !todo.completed)}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
            />
            
            {/* Completed todos section */}
            {completedTodos.length > 0 && (
              <div className={styles.completedSection}>
                <h3 className={styles.completedHeader}>
                  Completed ({completedTodos.length})
                </h3>
                <ul className={styles.todoList}>
                  {completedTodos.map((todo) => (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      toggleTodo={toggleTodo}
                      deleteTodo={deleteTodo}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
        
      case 'byDueDate':
        return (
          <div className={styles.dueDateView}>
            {/* Overdue */}
            {todosByDueDate.overdue.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#E53935', 
                  borderBottom: '2px solid #E53935',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  Overdue ({todosByDueDate.overdue.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.overdue
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* Today */}
            {todosByDueDate.today.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#FB8C00', 
                  borderBottom: '2px solid #FB8C00',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  Today ({todosByDueDate.today.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.today
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* Tomorrow */}
            {todosByDueDate.tomorrow.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#43A047', 
                  borderBottom: '2px solid #43A047',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  Tomorrow ({todosByDueDate.tomorrow.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.tomorrow
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* This Week */}
            {todosByDueDate.thisWeek.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#1E88E5', 
                  borderBottom: '2px solid #1E88E5',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  This Week ({todosByDueDate.thisWeek.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.thisWeek
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* Later */}
            {todosByDueDate.later.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#7B1FA2', 
                  borderBottom: '2px solid #7B1FA2',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  Later ({todosByDueDate.later.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.later
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* No Due Date */}
            {todosByDueDate.noDueDate.length > 0 && (
              <div className={styles.dueDateGroup} style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#9E9E9E', 
                  borderBottom: '2px solid #9E9E9E',
                  paddingBottom: '5px',
                  marginBottom: '10px'
                }}>
                  No Due Date ({todosByDueDate.noDueDate.length})
                </h3>
                <ul className={styles.todoList}>
                  {todosByDueDate.noDueDate
                    .filter(todo => !todo.completed)
                    .map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        toggleTodo={toggleTodo}
                        deleteTodo={deleteTodo}
                      />
                    ))}
                </ul>
              </div>
            )}
            
            {/* Completed todos section */}
            {completedTodos.length > 0 && (
              <div className={styles.completedSection}>
                <h3 className={styles.completedHeader}>
                  Completed ({completedTodos.length})
                </h3>
                <ul className={styles.todoList}>
                  {completedTodos.map((todo) => (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      toggleTodo={toggleTodo}
                      deleteTodo={deleteTodo}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
        
      default: // 'default' view
        return (
          <div>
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
          </div>
        );
    }
  };

  return (
    <div className={styles.container}>
      {/* View mode toggle */}
      <div style={viewToggleStyle}>
        <button 
          style={viewButtonStyle(viewMode === 'default')}
          onClick={() => setViewMode('default')}
        >
          Default View
        </button>
        <button 
          style={viewButtonStyle(viewMode === 'byCategory')}
          onClick={() => setViewMode('byCategory')}
        >
          By Category
        </button>
        <button 
          style={viewButtonStyle(viewMode === 'byPriority')}
          onClick={() => setViewMode('byPriority')}
        >
          By Priority
        </button>
        <button 
          style={viewButtonStyle(viewMode === 'byDueDate')}
          onClick={() => setViewMode('byDueDate')}
        >
          By Due Date
        </button>
      </div>
      
      {/* Render todos based on selected view */}
      {renderTodosByView()}
      
      {/* Stats */}
      <TodoStats stats={stats} showStats={showStats} />
    </div>
  );
});

TodoList.displayName = 'TodoList';

export default TodoList;
