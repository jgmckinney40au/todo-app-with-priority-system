# Quality Improvement Tickets

Generated from RFC-002: Enhanced To-Do App Features Implementation

---

## Ticket 1: Extend Todo Data Model and Implement Priority System

**Ticket ID**: TODO-201  
**Type**: Feature  
**Priority**: High  
**Story Points**: 8  
**Sprint**: Phase 1 - Enhanced Features  

### Summary
Extend the current Todo interface to support priority levels and implement a priority selection system with visual indicators and sorting capabilities.

### Description
Currently, our Todo interface only supports basic fields (`id`, `text`, `completed`). This ticket extends the data model to include priority levels and implements a complete priority management system with backward compatibility.

### Current Todo Interface
```typescript
// src/types/todo.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}
```

### Proposed Enhanced Interface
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
```

### Acceptance Criteria
- [ ] Extend Todo interface with new optional fields (backward compatible)
- [ ] Create priority configuration with colors and icons:
  - High: Red (#ef4444) with 🔥 icon
  - Medium: Orange (#f59e0b) with ⚡ icon  
  - Low: Green (#10b981) with 📝 icon
- [ ] Implement PrioritySelector component with dropdown interface
- [ ] Add data migration utility for existing todos (default to 'medium' priority)
- [ ] Implement priority-based sorting in TodoList component
- [ ] Add visual priority indicators (colored border, icons)
- [ ] Ensure all existing functionality remains unchanged
- [ ] Add proper ARIA labels for accessibility

### Technical Implementation
```typescript
// src/config/priorities.ts
export const PRIORITY_CONFIG = {
  high: { value: 'high', label: 'High Priority', color: '#ef4444', icon: '🔥', sortOrder: 1 },
  medium: { value: 'medium', label: 'Medium Priority', color: '#f59e0b', icon: '⚡', sortOrder: 2 },
  low: { value: 'low', label: 'Low Priority', color: '#10b981', icon: '📝', sortOrder: 3 }
};

// Migration utility
export const migrateTodo = (legacy: LegacyTodo, order: number): Todo => ({
  ...legacy,
  priority: 'medium',
  createdAt: new Date(),
  completedAt: legacy.completed ? new Date() : undefined,
  order
});
```

### Integration Points
- Update TodoItem component to display priority selector
- Modify TodoList sorting logic to prioritize by priority level
- Update main app state management to handle priority changes
- Ensure localStorage persistence includes new fields

### Definition of Done
- [ ] All new fields added to Todo interface
- [ ] Priority configuration implemented and exported
- [ ] PrioritySelector component created with full functionality
- [ ] Data migration tested with existing todos
- [ ] Visual priority indicators working correctly
- [ ] Priority-based sorting implemented
- [ ] Unit tests written for new functionality
- [ ] No breaking changes to existing components
- [ ] Accessibility audit passed

---

## Ticket 2: Enhance TodoItem Visual Completion Status and User Experience

**Ticket ID**: TODO-202  
**Type**: Improvement  
**Priority**: Medium  
**Story Points**: 5  
**Sprint**: Phase 1 - Enhanced Features  

### Summary
Improve visual distinction between completed and active todos, add completion timestamps, and enhance overall TodoItem user experience with better styling and animations.

### Description
Current TodoItem component lacks clear visual hierarchy for completed tasks. Users report difficulty distinguishing completed items at a glance. This ticket implements enhanced visual completion status with improved contrast, animations, and completion metadata.

### Current Issues
- Completed tasks not visually distinct enough
- No completion timestamp information
- Missing smooth transitions for state changes
- Poor visual hierarchy between active and completed tasks

### Proposed Enhancements
```typescript
// Enhanced TodoItem styling and behavior
<li 
  className={`todo-item ${todo.completed ? 'completed' : ''}`}
  style={{
    opacity: todo.completed ? 0.6 : 1,
    borderLeft: `4px solid ${priorityConfig.color}`
  }}
>
  {/* Task Text with strikethrough */}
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
</li>
```

### Acceptance Criteria
- [ ] Implement 60% opacity for completed tasks
- [ ] Add strikethrough text styling for completed todos
- [ ] Display completion timestamp when task is completed
- [ ] Add smooth transition animations for completion state changes
- [ ] Implement colored left border based on priority level
- [ ] Add checkmark animation on task completion
- [ ] Improve overall visual hierarchy and typography
- [ ] Ensure WCAG AA color contrast compliance
- [ ] Add hover states and visual feedback
- [ ] Maintain existing TodoItem prop interface compatibility

### Visual Specifications
- **Active tasks**: Full opacity, normal text weight, priority-colored border
- **Completed tasks**: 60% opacity, strikethrough text, muted colors
- **Completion indicator**: Smooth checkmark animation on toggle
- **Typography**: Clear hierarchy with improved readability
- **Animations**: 200ms ease-in-out transitions for state changes

### CSS Implementation
```css
.todo-item {
  transition: opacity 0.2s ease-in-out;
  border-left: 4px solid var(--priority-color);
}

.todo-item.completed {
  opacity: 0.6;
}

.todo-text.completed-text {
  text-decoration: line-through;
  color: var(--text-muted);
}

.completion-time {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-style: italic;
}
```

### Integration Requirements
- Work with existing Todo interface (use new completedAt field)
- Maintain current TodoItem props interface
- Integrate with priority system from Ticket TODO-201
- Support both touch and mouse interactions

### Definition of Done
- [ ] Visual completion status clearly distinguishes task states
- [ ] Completion timestamps display correctly
- [ ] Smooth animations implemented for state transitions
- [ ] Color contrast meets WCAG AA standards
- [ ] Priority-based border colors working
- [ ] Hover states and visual feedback implemented
- [ ] Cross-browser compatibility verified
- [ ] Mobile responsiveness tested
- [ ] No regression in existing functionality

---

## Ticket 3: Implement Drag-and-Drop Task Reordering System

**Ticket ID**: TODO-203  
**Type**: Feature  
**Priority**: Medium  
**Story Points**: 13  
**Sprint**: Phase 2 - Advanced Interactions  

### Summary
Implement intuitive drag-and-drop functionality to allow users to manually reorder tasks, replacing the current static list structure with interactive task management.

### Description
Users need the ability to manually organize their task order beyond automatic sorting. This ticket implements a complete drag-and-drop system using React DnD with support for both desktop and mobile devices, keyboard accessibility, and persistent ordering.

### Technical Approach
- Use React DnD library for drag-and-drop functionality
- Implement separate backends for desktop (HTML5) and mobile (Touch)
- Add visual drag handles and drop zone indicators
- Maintain task order persistence in localStorage
- Ensure full keyboard accessibility compliance

### Core Implementation
```typescript
// src/hooks/useDragAndDrop.ts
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

### Enhanced TodoList with DnD
```typescript
// src/components/TodoList.tsx
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  toggleTodo,
  deleteTodo,
  updatePriority,
  reorderTodos
}) => {
  const isTouchDevice = 'ontouchstart' in window;
  const backend = isTouchDevice ? TouchBackend : HTML5Backend;
  
  return (
    <DndProvider backend={backend}>
      <div className="todo-list-container">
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
      </div>
    </DndProvider>
  );
};
```

### Acceptance Criteria
- [ ] Install and configure React DnD with HTML5 and Touch backends
- [ ] Create DraggableTodoItem component with drag handles
- [ ] Implement visual feedback during drag operations (semi-transparent dragged item)
- [ ] Add drop zone highlighting when hovering over valid targets
- [ ] Implement reorderTodos function in main app state
- [ ] Add persistent order storage (update Todo.order field)
- [ ] Create keyboard accessibility for reordering (Arrow keys + modifier)
- [ ] Add undo functionality for accidental moves (5-second window)
- [ ] Implement touch-friendly drag handles for mobile devices
- [ ] Add visual drag handle indicators (⋮⋮ icon)
- [ ] Ensure drag operations work smoothly with 100+ todos
- [ ] Maintain existing sorting logic (priority + custom order)

### User Experience Requirements
- [ ] Drag handle appears on hover/focus
- [ ] Smooth animations during drag operations
- [ ] Clear visual feedback for valid drop zones
- [ ] Immediate visual reordering with optimistic updates
- [ ] Undo notification appears after reordering
- [ ] Works consistently across desktop and mobile
- [ ] Maintains accessibility standards (WCAG 2.1 AA)

### Performance Considerations
- [ ] Drag operations maintain 60fps performance
- [ ] Debounced persistence to avoid excessive localStorage writes
- [ ] Optimized rendering during drag operations
- [ ] Memory leak prevention for drag event listeners

### Integration Requirements
- Update main app component to handle reorderTodos callback
- Integrate with existing Todo interface (use order field)
- Work with priority system and visual enhancements
- Maintain compatibility with existing TodoItem props

### Technical Dependencies
```json
{
  "react-dnd": "^16.0.1",
  "react-dnd-html5-backend": "^16.0.1",
  "react-dnd-touch-backend": "^16.0.1"
}
```

### Definition of Done
- [ ] React DnD successfully integrated with both backends
- [ ] Drag-and-drop functionality working on desktop and mobile
- [ ] Visual feedback and animations implemented
- [ ] Keyboard accessibility for reordering completed
- [ ] Order persistence working correctly
- [ ] Undo functionality implemented and tested
- [ ] Performance benchmarks met (60fps, <100ms response)
- [ ] Cross-browser compatibility verified
- [ ] Unit and integration tests written
- [ ] No breaking changes to existing functionality
- [ ] Accessibility audit passed

---

## Implementation Order and Dependencies

1. **TODO-201** (Priority System) - Foundation for other features
2. **TODO-202** (Visual Enhancements) - Can be developed in parallel with TODO-201
3. **TODO-203** (Drag-and-Drop) - Depends on TODO-201 for order field

**Total Estimated Effort**: 26 Story Points (~4-5 sprints)  
**Key Dependencies**: React DnD library installation, enhanced Todo interface
**Risk Mitigation**: Feature flags for gradual rollout, comprehensive testing strategy
