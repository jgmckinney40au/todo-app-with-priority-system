import React, { useState } from "react";

interface TodoFormProps {
  addTodo: (text: string) => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ addTodo }) => {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Poor validation logic
    if (!text) {
      setError("Please enter a todo");
      setIsSubmitting(false);
      return;
    }

    if (text.length > 100) {
      // Magic number without constant
      setError("Todo is too long");
      setIsSubmitting(false);
      return;
    }

    // No error clearing
    try {
      addTodo(text);
      setText("");
    } catch (err) {
      // Poor error handling
      setError("Something went wrong");
    }
    setIsSubmitting(false);
  };

  // Inline styles - poor practice
  const inputStyle = {
    border: error ? "2px solid red" : "1px solid #ccc",
  };

  return (
    <div>
      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="todo-input"
          style={inputStyle}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a new todo..."
          disabled={isSubmitting}
        />
        <button type="submit" className="add-button" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add"}
        </button>
      </form>
      {error && (
        <div className="error" style={{ color: "red" }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default TodoForm;
