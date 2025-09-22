import React, { useState, useEffect, useMemo, useCallback } from "react";
import Head from "next/head";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import { Todo, DEFAULT_CATEGORIES } from "@/types/todo";
import { suggestCategory } from "@/utils/smartOrganize";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);

  // Fixed: useEffect with proper dependencies
  useEffect(() => {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.log("Todos updated:", todos);
    }
  }, [todos]); // Added dependency array

  // ID generation using crypto API
  const generateId = useCallback((): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback for older browsers
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Add todo with smart organize features
  const addTodo = useCallback((todoData: Omit<Todo, 'id'>) => {
    const { text } = todoData;
    
    // Validation
    const trimmedText = text.trim();
    if (!trimmedText) {
      throw new Error("Todo text cannot be empty");
    }
    if (trimmedText.length > 100) {
      throw new Error("Todo text cannot exceed 100 characters");
    }

    // Auto-suggest category if not provided
    let category = todoData.category;
    if (!category) {
      category = suggestCategory(trimmedText);
    }

    // Create the new todo with all properties
    const newTodo: Todo = {
      ...todoData,
      id: generateId(),
      text: trimmedText,
      completed: false,
      category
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

  // Enhanced stats with smart organize features
  const todoStats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = total - completed;
    
    // Category breakdown
    const byCategory = DEFAULT_CATEGORIES.reduce((acc, category) => {
      acc[category] = todos.filter(todo => todo.category === category).length;
      return acc;
    }, {} as Record<string, number>);
    
    // Priority breakdown
    const byPriority = {
      high: todos.filter(todo => todo.priority === 'high').length,
      medium: todos.filter(todo => todo.priority === 'medium').length,
      low: todos.filter(todo => todo.priority === 'low').length,
    };
    
    // Time estimates
    const totalEstimatedMinutes = todos.reduce((sum, todo) => 
      sum + (todo.estimatedMinutes || 0), 0);
    
    // Due soon (within next 3 days)
    const now = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(now.getDate() + 3);
    
    const dueSoon = todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate <= threeDaysFromNow && dueDate >= now;
    }).length;
    
    return { 
      total, 
      completed, 
      pending,
      byCategory,
      byPriority,
      totalEstimatedMinutes,
      dueSoon
    };
  }, [todos]);

  // Smart organize function to sort todos by priority, due date, etc.
  const getOrganizedTodos = useCallback(() => {
    return [...todos].sort((a, b) => {
      // First sort by completion status
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      
      // Then by priority (high > medium > low)
      const priorityOrder = { high: 0, medium: 1, low: 2, undefined: 3 };
      const priorityA = priorityOrder[a.priority || 'undefined'];
      const priorityB = priorityOrder[b.priority || 'undefined'];
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      
      // Then by due date (if available)
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (a.dueDate) {
        return -1; // a has due date, b doesn't
      } else if (b.dueDate) {
        return 1;  // b has due date, a doesn't
      }
      
      // Finally by text alphabetically
      return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
    });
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
          <h1>Smart Todo List</h1>
          <div className="stats" style={{ marginBottom: '20px' }}>
            <div style={{ marginBottom: '10px' }}>
              <span style={{ marginRight: '15px' }}>Total: {todoStats.total}</span>
              <span style={{ marginRight: '15px' }}>Completed: {todoStats.completed}</span>
              <span style={{ marginRight: '15px' }}>Pending: {todoStats.pending}</span>
              {todoStats.dueSoon > 0 && (
                <span style={{ color: '#ff9800', fontWeight: 'bold' }}>
                  Due Soon: {todoStats.dueSoon}
                </span>
              )}
            </div>
            {todoStats.totalEstimatedMinutes > 0 && (
              <div style={{ fontSize: '0.9em', color: '#666' }}>
                Total Estimated Time: {Math.floor(todoStats.totalEstimatedMinutes / 60)}h {todoStats.totalEstimatedMinutes % 60}m
              </div>
            )}
          </div>
          <TodoForm addTodo={addTodo} />
          <TodoList
            todos={getOrganizedTodos()}
            toggleTodo={toggleTodo}
            deleteTodo={deleteTodo}
          />
        </div>
      </main>
    </>
  );
}
