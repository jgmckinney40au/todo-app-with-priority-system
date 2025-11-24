import React, { useState, useEffect, useMemo, useCallback } from "react";
import Head from "next/head";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import { Todo, migrateTodo, LegacyTodo, PriorityLevel } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);

  // Load todos with migration support
  useEffect(() => {
    const stored = localStorage.getItem('todos');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Check if migration is needed
        const migrated = parsed.map((todo: any, index: number) => {
          if ('priority' in todo) {
            // Already migrated, ensure dates are Date objects
            return {
              ...todo,
              createdAt: new Date(todo.createdAt),
              completedAt: todo.completedAt ? new Date(todo.completedAt) : undefined
            };
          } else {
            // Legacy todo, migrate it
            return migrateTodo(todo as LegacyTodo, index);
          }
        });
        setTodos(migrated);
      } catch (error) {
        console.error('Error loading todos:', error);
      }
    }
  }, []);

  // Save todos to localStorage
  useEffect(() => {
    if (todos.length > 0) {
      localStorage.setItem('todos', JSON.stringify(todos));
    }
  }, [todos]);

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
      priority: 'medium', // Default priority
      createdAt: new Date(),
      order: todos.length
    };
    setTodos(prevTodos => [...prevTodos, newTodo]);
  }, [generateId, todos.length]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prevTodos =>
      prevTodos.map((todo) =>
        todo.id === id
          ? {
            ...todo,
            completed: !todo.completed,
            completedAt: !todo.completed ? new Date() : undefined
          }
          : todo
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prevTodos => prevTodos.filter((todo) => todo.id !== id));
  }, []);

  // New function to update priority
  const updatePriority = useCallback((id: string, priority: PriorityLevel) => {
    setTodos(prevTodos =>
      prevTodos.map((todo) =>
        todo.id === id ? { ...todo, priority } : todo
      )
    );
  }, []);

  // Memoized computations - only recalculate when todos change
  const todoStats = useMemo(() => {
    const completedCount = todos.filter((todo) => todo.completed).length;
    const pendingCount = todos.length - completedCount;
    const highPriorityCount = todos.filter((todo) => !todo.completed && todo.priority === 'high').length;

    return {
      total: todos.length,
      completed: completedCount,
      pending: pendingCount,
      highPriority: highPriorityCount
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
            <span>High Priority: {todoStats.highPriority}</span>
          </div>
          <TodoForm addTodo={addTodo} />
          <TodoList
            todos={todos}
            toggleTodo={toggleTodo}
            deleteTodo={deleteTodo}
            updatePriority={updatePriority}
          />
        </div>
      </main>
    </>
  );
}
