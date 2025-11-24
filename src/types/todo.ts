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

// Legacy interface for migration
export interface LegacyTodo {
	id: string;
	text: string;
	completed: boolean;
}

// Migration utility
export const migrateTodo = (legacy: LegacyTodo, order: number): Todo => ({
	...legacy,
	priority: 'medium',
	createdAt: new Date(),
	completedAt: legacy.completed ? new Date() : undefined,
	order
});

export type PriorityLevel = 'high' | 'medium' | 'low';

// Priority configuration (since we can't create new files)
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
