import React, { useState, useEffect } from "react";
import Head from "next/head";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import { Todo } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [count, setCount] = useState(0);
  const [userInput, setUserInput] = useState("");

  // Inefficient: runs on every render
  useEffect(() => {
    setCount(todos.length);
    console.log("Todos updated:", todos); // Poor practice: console.log in production
  });

  // Poor ID generation - potential collisions
  const generateId = () => {
    return Math.random().toString();
  };

  const addTodo = (text: string) => {
    // No validation
    const newTodo: Todo = {
      id: generateId(),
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

  // Unnecessary computation on every render
  const completedCount = todos.filter((todo) => todo.completed).length;
  const pendingCount = todos.filter((todo) => !todo.completed).length;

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
          <div className="stats">
            <span>Total: {count}</span>
            <span>Completed: {completedCount}</span>
            <span>Pending: {pendingCount}</span>
          </div>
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
