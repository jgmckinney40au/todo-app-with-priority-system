import React, { useState, useEffect } from "react";
import { Todo, DEFAULT_CATEGORIES } from "@/types/todo";
import { suggestCategory } from "@/utils/smartOrganize";

interface TodoFormProps {
  addTodo: (todo: Omit<Todo, 'id'>) => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ addTodo }) => {
  const [text, setText] = useState("");
  const [category, setCategory] = useState<string>("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(15);
  const [dueDate, setDueDate] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-suggest category based on text
  useEffect(() => {
    if (text && !category) {
      const suggestedCategory = suggestCategory(text);
      setCategory(suggestedCategory);
    }
  }, [text, category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validation
    if (!text.trim()) {
      setError("Please enter a todo");
      setIsSubmitting(false);
      return;
    }

    if (text.length > 100) {
      setError("Todo is too long (maximum 100 characters)");
      setIsSubmitting(false);
      return;
    }

    try {
      // Create the todo object with all fields
      const newTodo: Omit<Todo, 'id'> = {
        text: text.trim(),
        completed: false,
        category: category || undefined,
        priority: priority || undefined,
        estimatedMinutes: estimatedMinutes || undefined,
        dueDate: dueDate || undefined,
        description: description.trim() || undefined,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : undefined
      };

      addTodo(newTodo);
      
      // Reset form
      setText("");
      setCategory("");
      setPriority("medium");
      setEstimatedMinutes(15);
      setDueDate("");
      setDescription("");
      setTags("");
      setShowAdvanced(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
    
    setIsSubmitting(false);
  };

  const formStyle = {
    marginBottom: '20px',
  };

  const inputStyle = {
    border: error ? "2px solid red" : "1px solid #ccc",
    padding: '8px',
    marginBottom: '10px',
    width: '100%',
  };

  const buttonStyle = {
    padding: '8px 16px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    marginRight: '10px',
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#2196F3',
  };

  const formRowStyle = {
    display: 'flex',
    gap: '10px',
    marginBottom: '10px',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold' as const,
  };

  const fieldStyle = {
    flex: 1,
  };

  return (
    <div style={formStyle}>
      <form className="todo-form" onSubmit={handleSubmit}>
        {/* Main input row */}
        <div style={formRowStyle}>
          <input
            type="text"
            className="todo-input"
            style={inputStyle}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a new todo..."
            disabled={isSubmitting}
          />
          <button 
            type="button" 
            style={secondaryButtonStyle}
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? 'Simple' : 'Advanced'}
          </button>
          <button type="submit" style={buttonStyle} disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Add"}
          </button>
        </div>

        {/* Advanced options */}
        {showAdvanced && (
          <div className="advanced-options">
            {/* Category and Priority */}
            <div style={formRowStyle}>
              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="category">Category</label>
                <select
                  id="category"
                  style={inputStyle}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Auto-detect</option>
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  style={inputStyle}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                  disabled={isSubmitting}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Estimated Time and Due Date */}
            <div style={formRowStyle}>
              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="estimatedMinutes">Estimated Time (minutes)</label>
                <input
                  id="estimatedMinutes"
                  type="number"
                  style={inputStyle}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 0)}
                  min="1"
                  max="480"
                  disabled={isSubmitting}
                />
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="dueDate">Due Date</label>
                <input
                  id="dueDate"
                  type="date"
                  style={inputStyle}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label style={labelStyle} htmlFor="description">Description (optional)</label>
              <textarea
                id="description"
                style={inputStyle}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details..."
                rows={2}
                disabled={isSubmitting}
              />
            </div>

            {/* Tags */}
            <div>
              <label style={labelStyle} htmlFor="tags">Tags (comma separated)</label>
              <input
                id="tags"
                type="text"
                style={inputStyle}
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="work, urgent, meeting, etc."
                disabled={isSubmitting}
              />
            </div>
          </div>
        )}
      </form>
      
      {error && (
        <div className="error" style={{ color: "red", marginTop: '5px' }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default TodoForm;
