import React, { useState, useEffect, useMemo, useCallback } from "react";
import Head from "next/head";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import { Todo } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);

  // Fixed: useEffect with proper dependencies
  useEffect(() => {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.log("Todos updated:", todos);
    }
  }, [todos]); // Added dependency array

  // Fixed: Better ID generation using crypto API
  const generateId = useCallback((): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback for older browsers
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Fixed: Input validation and error handling
  const addTodo = useCallback((text: string) => {
    const trimmedText = text.trim();
    if (!trimmedText) {
      throw new Error("Todo text cannot be empty");
    }
    if (trimmedText.length > 100) {
      throw new Error("Todo text cannot exceed 100 characters");
    }

    const newTodo: Todo = {
      id: generateId(),
      text: trimmedText,
      completed: false,
    };
    setTodos(prevTodos => [...prevTodos, newTodo]);
  }, [generateId]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prevTodos =>
      prevTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prevTodos => prevTodos.filter((todo) => todo.id !== id));
  }, []);

  // Fixed: Memoized expensive computations
  const todoStats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = total - completed;
    
    return { total, completed, pending };
  }, [todos]);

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
            <span>Total: {todoStats.total}</span>
            <span>Completed: {todoStats.completed}</span>
            <span>Pending: {todoStats.pending}</span>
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
