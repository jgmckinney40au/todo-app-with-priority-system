import React, { useState } from 'react';

interface TodoFormProps {
	addTodo: (text: string) => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ addTodo }) => {
	const [text, setText] = useState('');

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (text.trim()) {
			addTodo(text.trim());
			setText('');
		}
	};

	return (
		<form className="todo-form" onSubmit={handleSubmit}>
			<input
				type="text"
				className="todo-input"
				value={text}
				onChange={(e) => setText(e.target.value)}
				placeholder="Add a new todo..."
			/>
			<button type="submit" className="add-button">
				Add
			</button>
		</form>
	);
};

export default TodoForm;

