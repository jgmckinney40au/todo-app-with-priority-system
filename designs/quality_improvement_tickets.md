# Quality Improvement Tickets

## Ticket 1: TODO-001

**Title:** Extend Todo Interface with Smart Organize Fields

**Type:** Task

**Priority:** High

**Story Points:** 3

**Description:**
Extend the existing Todo interface in `src/types/todo.ts` to support the Smart Organize feature. This will include adding fields for categorization, priority, time estimation, due dates, and tags.

**Acceptance Criteria:**
- Update the Todo interface with the following optional fields:
  - `category?: string`
  - `priority?: 'low' | 'medium' | 'high'`
  - `estimatedMinutes?: number`
  - `dueDate?: string`
  - `description?: string`
  - `tags?: string[]`
- Add constants for default categories and priority weights
- Ensure backward compatibility with existing todos
- Update TypeScript types throughout the application
- Add JSDoc comments for new fields

**Technical Notes:**
- Existing todos should continue to work without these fields
- The implementation should follow the TypeScript best practices in the current codebase
- No UI changes are required for this ticket

**Dependencies:**
- None

**Labels:** enhancement, smart-organize, foundation

---

## Ticket 2: TODO-002

**Title:** Implement Smart Categorization Algorithm

**Type:** Feature

**Priority:** High

**Story Points:** 5

**Description:**
Create a utility function that can analyze a todo's text and automatically suggest an appropriate category. This is a core component of the Smart Organize feature that will reduce manual categorization effort for users.

**Acceptance Criteria:**
- Create a new utility file `src/utils/smartOrganize.ts`
- Implement a `suggestCategory` function that takes a todo text and returns a suggested category
- Define keyword mappings for at least 5 default categories
- Implement a scoring system that weighs keyword matches
- Add unit tests with at least 10 test cases covering various inputs
- Function should return 'Other' when no category matches
- Document the algorithm with comments

**Technical Notes:**
- The algorithm should be case-insensitive
- Performance should be optimized for quick execution (< 10ms per todo)
- Consider partial word matches and common variations
- Implementation should be pure JavaScript/TypeScript without external NLP libraries

**Example Implementation:**
```typescript
// Example keyword mapping
const CATEGORY_KEYWORDS = {
  Work: ['meeting', 'project', 'client', 'report', 'email'],
  Personal: ['friend', 'family', 'hobby', 'call', 'birthday'],
  // Additional categories
};

// Example function signature
function suggestCategory(text: string): string {
  // Implementation here
}
```

**Dependencies:**
- TODO-001: Extend Todo Interface

**Labels:** algorithm, smart-organize, categorization

---

## Ticket 3: TODO-003

**Title:** Enhance TodoItem Component to Display Priority and Due Date

**Type:** Feature

**Priority:** Medium

**Story Points:** 5

**Description:**
Update the TodoItem component to display priority levels and due dates, providing users with visual cues about task importance and deadlines. This enhancement will improve the user experience by making critical task information immediately visible.

**Acceptance Criteria:**
- Update `src/components/TodoItem.tsx` to display priority badges (high, medium, low)
- Add visual styling for different priority levels (red for high, yellow for medium, blue for low)
- Display due date in a human-readable format (e.g., "Due Mon, Sep 15")
- Highlight overdue tasks with a distinct visual treatment
- Ensure the component gracefully handles todos without priority or due date
- Maintain existing functionality for toggling and deleting todos
- Add appropriate accessibility attributes (aria-labels, etc.)

**Technical Notes:**
- Follow the existing component structure and styling patterns
- Use CSS modules for styling as per the current pattern
- Ensure responsive design works on various screen sizes
- No changes to the data fetching or state management in this ticket

**UI Requirements:**
- Priority badge should be a pill/rounded rectangle with appropriate color
- Due date should be displayed in a secondary text color
- Overdue dates should be highlighted in red
- Layout should accommodate todos with and without these fields

**Dependencies:**
- TODO-001: Extend Todo Interface

**Labels:** ui, smart-organize, enhancement
