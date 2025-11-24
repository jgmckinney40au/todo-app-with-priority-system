# RFC: Enhanced To-Do App Features Implementation

**RFC ID**: RFC-002  
**Author**: Engineering Team  
**Date**: November 24, 2024  
**Status**: Draft  
**Reviewers**: Engineering Team, Product Team, UX Team  
**Related Documents**: PRD Enhanced To-Do App Features v1.0

## Summary

This RFC proposes the technical implementation approach for enhancing our To-Do application with priority levels, improved visual completion status, and drag-and-drop reordering functionality. The implementation maintains backward compatibility while introducing modern UX patterns and accessibility standards.

## Motivation

### Current Technical Limitations
- **Basic Data Model**: Current Todo interface lacks metadata for advanced features
- **Static UI**: No interactive reordering or visual priority indicators
- **Poor Visual Hierarchy**: Completed tasks lack clear visual distinction
- **Limited Scalability**: Architecture doesn't support complex task management features

### Business Drivers
- User feedback indicates need for better task organization (85% of power users)
- Competitive differentiation in crowded productivity app market
- Foundation for future premium features and monetization
- Improved user retention through enhanced productivity workflows

## Detailed Design

### 1. Data Model Evolution

#### Current State
```typescript
// src/types/todo.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}
```

#### Proposed Enhanced Model
```typescript
// src/types/todo.ts
export interface Todo {
  // Existing fields (backward compatible)
  id: string;
  text: string;
  completed: boolean;
  
  // New fields with defaults
  priority: 'high' | 'medium' | 'low';
  createdAt: Date;
  completedAt?: Date;
  order: number;
}

// Migration utility
export interface LegacyTodo {
  id: string;
  text: string;
  completed: boolean;
}

export const migrateTodo = (legacy: LegacyTodo, order: number): Todo => ({
  ...legacy,
  priority: 'medium',
  createdAt: new Date(),
  completedAt: legacy.completed ? new Date() : undefined,
  order
});
```

### 2. Priority System Architecture

#### Priority Configuration
```typescript
// src/config/priorities.ts
export const PRIORITY_CONFIG = {
  high: {
    value: 'high' as const,
    label: 'High Priority',
    color: '#ef4444',
    icon: '🔥',
    sortOrder: 1
  },
  medium: {
    value: 'medium' as const,
    label: 'Medium Priority', 
    color: '#f59e0b',
    icon: '⚡',
    sortOrder: 2
  },
  low: {
    value: 'low' as const,
    label: 'Low Priority',
    color: '#10b981',
    icon: '📝',
    sortOrder: 3
  }
} as const;

export type PriorityLevel = keyof typeof PRIORITY_CONFIG;
```

#### Priority Selector Component
```typescript
// src/components/PrioritySelector.tsx
interface PrioritySelectorProps {
  currentPriority: PriorityLevel;
  onChange: (priority: PriorityLevel) => void;
  disabled?: boolean;
}

export const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  currentPriority,
  onChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="priority-selector" role="combobox" aria-expanded={isOpen}>
      <button
        className="priority-trigger"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-label={`Current priority: ${PRIORITY_CONFIG[currentPriority].label}`}
      >
        <span className="priority-icon">
          {PRIORITY_CONFIG[currentPriority].icon}
        </span>
      </button>
      
      {isOpen && (
        <div className="priority-dropdown" role="listbox">
          {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
            <button
              key={key}
              className={`priority-option ${key === currentPriority ? 'selected' : ''}`}
              onClick={() => {
                onChange(key as PriorityLevel);
                setIsOpen(false);
              }}
              role="option"
              aria-selected={key === currentPriority}
            >
              <span className="priority-icon">{config.icon}</span>
              <span className="priority-label">{config.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
```

### 3. Enhanced TodoItem Component

#### Updated TodoItem with Priority and Visual Enhancements
```typescript
// src/components/TodoItem.tsx
interface TodoItemProps {
  todo: Todo;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updatePriority: (id: string, priority: PriorityLevel) => void;
  isDragging?: boolean;
  dragHandleProps?: any;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  toggleTodo,
  deleteTodo,
  updatePriority,
  isDragging = false,
  dragHandleProps
}) => {
  const priorityConfig = PRIORITY_CONFIG[todo.priority];
  
  const handleToggle = useCallback(() => {
    toggleTodo(todo.id);
  }, [todo.id, toggleTodo]);
  
  const handlePriorityChange = useCallback((priority: PriorityLevel) => {
    updatePriority(todo.id, priority);
  }, [todo.id, updatePriority]);
  
  return (
    <li 
      className={`todo-item ${todo.completed ? 'completed' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        opacity: todo.completed ? 0.6 : 1,
        borderLeft: `4px solid ${priorityConfig.color}`
      }}
    >
      {/* Drag Handle */}
      <div 
        className="drag-handle" 
        {...dragHandleProps}
        aria-label="Drag to reorder"
        tabIndex={0}
      >
        ⋮⋮
      </div>
      
      {/* Priority Indicator */}
      <PrioritySelector
        currentPriority={todo.priority}
        onChange={handlePriorityChange}
        disabled={todo.completed}
      />
      
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={handleToggle}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        className="todo-checkbox"
      />
      
      {/* Task Text */}
      <span 
        className={`todo-text ${todo.completed ? 'completed-text' : ''}`}
        onClick={handleToggle}
      >
        {todo.text}
      </span>
      
      {/* Completion Timestamp */}
      {todo.completed && todo.completedAt && (
        <span className="completion-time">
          Completed {formatRelativeTime(todo.completedAt)}
        </span>
      )}
      
      {/* Delete Button */}
      <button
        className="delete-button"
        onClick={() => deleteTodo(todo.id)}
        aria-label={`Delete todo: ${todo.text}`}
      >
        🗑️
      </button>
    </li>
  );
};
```

### 4. Drag-and-Drop Implementation

#### React DnD Integration
```typescript
// src/hooks/useDragAndDrop.ts
import { useDrag, useDrop } from 'react-dnd';

export const useTodoDrag = (todo: Todo, index: number) => {
  const [{ isDragging }, drag, dragPreview] = useDrag({
    type: 'TODO_ITEM',
    item: { id: todo.id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  
  return { isDragging, drag, dragPreview };
};

export const useTodoDrop = (index: number, moveTodo: (dragIndex: number, hoverIndex: number) => void) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'TODO_ITEM',
    hover: (item: { id: string; index: number }) => {
      if (item.index !== index) {
        moveTodo(item.index, index);
        item.index = index;
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  });
  
  return { isOver, drop };
};
```

#### Enhanced TodoList with Drag-and-Drop
```typescript
// src/components/TodoList.tsx
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updatePriority: (id: string, priority: PriorityLevel) => void;
  reorderTodos: (dragIndex: number, hoverIndex: number) => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  toggleTodo,
  deleteTodo,
  updatePriority,
  reorderTodos
}) => {
  // Detect touch device for appropriate backend
  const isTouchDevice = 'ontouchstart' in window;
  const backend = isTouchDevice ? TouchBackend : HTML5Backend;
  
  // Sort todos by priority and order
  const sortedTodos = useMemo(() => {
    return [...todos].sort((a, b) => {
      // First by completion status
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      // Then by priority
      const priorityDiff = PRIORITY_CONFIG[a.priority].sortOrder - PRIORITY_CONFIG[b.priority].sortOrder;
      if (priorityDiff !== 0) return priorityDiff;
      // Finally by custom order
      return a.order - b.order;
    });
  }, [todos]);
  
  const activeTodos = sortedTodos.filter(todo => !todo.completed);
  const completedTodos = sortedTodos.filter(todo => todo.completed);
  
  return (
    <DndProvider backend={backend}>
      <div className="todo-list-container">
        {/* Active Todos */}
        {activeTodos.length > 0 && (
          <section className="active-todos">
            <h3>Active Tasks ({activeTodos.length})</h3>
            <ul className="todo-list">
              {activeTodos.map((todo, index) => (
                <DraggableTodoItem
                  key={todo.id}
                  todo={todo}
                  index={index}
                  toggleTodo={toggleTodo}
                  deleteTodo={deleteTodo}
                  updatePriority={updatePriority}
                  moveTodo={reorderTodos}
                />
              ))}
            </ul>
          </section>
        )}
        
        {/* Completed Todos */}
        {completedTodos.length > 0 && (
          <section className="completed-todos">
            <h3>Completed ({completedTodos.length})</h3>
            <ul className="todo-list completed">
              {completedTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  toggleTodo={toggleTodo}
                  deleteTodo={deleteTodo}
                  updatePriority={updatePriority}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </DndProvider>
  );
};
```

### 5. State Management Updates

#### Enhanced Main App Component
```typescript
// src/pages/index.tsx
export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  
  // Load todos with migration
  useEffect(() => {
    const stored = localStorage.getItem('todos');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Check if migration needed
      const migrated = parsed.map((todo: any, index: number) => 
        'priority' in todo ? todo : migrateTodo(todo, index)
      );
      setTodos(migrated);
    }
  }, []);
  
  // Save todos
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);
  
  const addTodo = useCallback((text: string) => {
    const newTodo: Todo = {
      id: generateId(),
      text: text.trim(),
      completed: false,
      priority: 'medium',
      createdAt: new Date(),
      order: todos.length
    };
    setTodos(prev => [...prev, newTodo]);
  }, [todos.length]);
  
  const updatePriority = useCallback((id: string, priority: PriorityLevel) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, priority } : todo
    ));
  }, []);
  
  const reorderTodos = useCallback((dragIndex: number, hoverIndex: number) => {
    setTodos(prev => {
      const newTodos = [...prev];
      const draggedTodo = newTodos[dragIndex];
      newTodos.splice(dragIndex, 1);
      newTodos.splice(hoverIndex, 0, draggedTodo);
      
      // Update order values
      return newTodos.map((todo, index) => ({ ...todo, order: index }));
    });
  }, []);
  
  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { 
            ...todo, 
            completed: !todo.completed,
            completedAt: !todo.completed ? new Date() : undefined
          }
        : todo
    ));
  }, []);
  
  // ... rest of component
};
```

## Technical Considerations

### Performance Optimizations
1. **Memoization**: Use React.memo for TodoItem components
2. **Virtual Scrolling**: Implement for lists with 100+ items
3. **Debounced Persistence**: Batch localStorage writes
4. **Optimistic Updates**: Immediate UI feedback for all interactions

### Accessibility Implementation
```typescript
// src/utils/accessibility.ts
export const ARIA_LABELS = {
  dragHandle: 'Drag to reorder task',
  prioritySelector: (priority: string) => `Current priority: ${priority}`,
  todoCheckbox: (text: string, completed: boolean) => 
    `Mark "${text}" as ${completed ? 'incomplete' : 'complete'}`,
  deleteButton: (text: string) => `Delete todo: ${text}`
};

export const KEYBOARD_SHORTCUTS = {
  TOGGLE_TODO: 'Space',
  DELETE_TODO: 'Delete',
  MOVE_UP: 'ArrowUp',
  MOVE_DOWN: 'ArrowDown'
};
```

### Error Handling and Resilience
```typescript
// src/utils/errorHandling.ts
export class TodoError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'TodoError';
  }
}

export const withError
