import React from 'react';
import { Todo } from '@/types/todo';

interface TodoItemProps {
	todo: Todo;
	toggleTodo: (id: string) => void;
	deleteTodo: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, toggleTodo, deleteTodo }) => {
	return (
		<li className="todo-item">
			<input
				type="checkbox"
				className="todo-checkbox"
				checked={todo.completed}
				onChange={() => toggleTodo(todo.id)}
			/>
			<span className={`todo-text ${todo.completed ? 'completed' : ''}`}>
				{todo.text}
			</span>
			<button
				className="delete-button"
				onClick={() => deleteTodo(todo.id)}
			>
				Delete
			</button>
		</li>
	);
};

export default TodoItem;

