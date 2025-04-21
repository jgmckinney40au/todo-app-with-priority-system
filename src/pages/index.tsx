import React, { useState } from 'react';
import Head from 'next/head';
import TodoForm from '@/components/TodoForm';
import TodoList from '@/components/TodoList';
import { Todo } from '@/types/todo';

export default function Home() {
	const [todos, setTodos] = useState<Todo[]>([]);

	const addTodo = (text: string) => {
		const newTodo: Todo = {
			id: Date.now().toString(),
			text,
			completed: false,
		};
		setTodos([...todos, newTodo]);
	};

	const toggleTodo = (id: string) => {
		setTodos(
			todos.map((todo) =>
				todo.id === id ? { ...todo, completed: !todo.completed } : todo
			)
		);
	};

	const deleteTodo = (id: string) => {
		setTodos(todos.filter((todo) => todo.id !== id));
	};

	return (
		<>
			<Head>
				<title>Todo App</title>
				<meta name="description" content="A simple todo app" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<link rel="icon" href="/favicon.ico" />
			</Head>
			<main>
				<div className="container">
					<h1>Todo List</h1>
					<TodoForm addTodo={addTodo} />
					<TodoList
						todos={todos}
						toggleTodo={toggleTodo}
						deleteTodo={deleteTodo}
					/>
				</div>
			</main>
		</>
	);
}

