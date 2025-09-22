/**
 * Represents a todo item in the application.
 * 
 * @property id - Unique identifier for the todo
 * @property text - The main text content of the todo
 * @property completed - Whether the todo has been completed
 * @property category - The category this todo belongs to (e.g., Work, Personal)
 * @property priority - The priority level of the todo
 * @property estimatedMinutes - Estimated time to complete in minutes
 * @property dueDate - The date by which the todo should be completed (ISO string)
 * @property description - Additional details about the todo
 * @property tags - Array of tags for additional categorization
 */
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  estimatedMinutes?: number;
  dueDate?: string;
  description?: string;
  tags?: string[];
}

/**
 * Default categories for organizing todos.
 */
export const DEFAULT_CATEGORIES = [
  'Work',
  'Personal',
  'Health',
  'Shopping',
  'Finance',
  'Education',
  'Home',
  'Other'
];

/**
 * Priority weights for sorting todos.
 * Higher weights indicate higher priority.
 */
export const PRIORITY_WEIGHTS = {
  high: 3,
  medium: 2,
  low: 1
};
