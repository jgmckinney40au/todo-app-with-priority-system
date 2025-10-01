import React, { useState, useEffect, useMemo, useCallback } from "react";
import Head from "next/head";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import { Todo } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);

  // Fixed: useEffect with proper dependency array
  useEffect(() => {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.log("Todos updated:", todos);
    }
  }, [todos]);

  // Better ID generation - no collisions
  const generateId = useCallback(() => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const addTodo = useCallback((text: string) => {
    // Input validation
    const trimmedText = text.trim();
    if (!trimmedText) return;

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

  // Memoized computations - only recalculate when todos change
  const todoStats = useMemo(() => {
    const completedCount = todos.filter((todo) => todo.completed).length;
    const pendingCount = todos.length - completedCount;

    return {
      total: todos.length,
      completed: completedCount,
      pending: pendingCount
    };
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
