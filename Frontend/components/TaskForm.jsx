import { useState, useEffect } from "react";
import api from "../Lib/axios";
import { 
  FaSave, 
  FaTimes, 
  FaArrowDown, 
  FaExclamation, 
  FaExclamationTriangle,
  FaFire
} from "react-icons/fa";

export default function TaskForm({ task, type = "add", onClose, refreshTasks }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (type === "edit" && task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "medium",
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : ""
      });
    }
  }, [task, type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setLoading(true);
    try {
      if (type === "add") {
        await api.post("/api/tasks", formData);
      } else {
        await api.put(`/api/tasks/${task._id}`, formData);
      }
      refreshTasks();
      onClose();
    } catch (error) {
      console.error("Error saving task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Priority options with icons
  const priorityOptions = [
    {
      value: "low",
      label: "Low Priority",
      icon: <FaArrowDown className="text-green-500" />,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    {
      value: "medium",
      label: "Medium Priority", 
      icon: <FaExclamation className="text-yellow-500" />,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200"
    },
    {
      value: "high",
      label: "High Priority",
      icon: <FaFire className="text-red-500" />,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200"
    }
  ];

  const getCurrentPriority = () => {
    return priorityOptions.find(option => option.value === formData.priority);
  };

  return (
    <div className="m-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-2xl font-bold text-center text-gray-800">
          {type === "add" ? "➕ Add New Task" : "✏️ Edit Task"}
        </h2>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="What needs to be done?"
            className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add some details..."
            rows="3"
            className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Priority & Due Date */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <div className="relative">
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                {getCurrentPriority()?.icon}
              </div>
            </div>
            
            {/* Priority Preview */}
            <div className={`mt-2 p-2 rounded-lg border ${getCurrentPriority()?.borderColor} ${getCurrentPriority()?.bgColor} transition-all duration-300`}>
              <div className="flex items-center gap-2 text-sm">
                {getCurrentPriority()?.icon}
                <span className={getCurrentPriority()?.color}>
                  {getCurrentPriority()?.label}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Due Date
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

      

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-300 hover:scale-105 flex-1 justify-center"
          >
            <FaTimes />
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-300 hover:scale-105 flex-1 justify-center"
          >
            <FaSave />
            {loading ? "Saving..." : (type === "add" ? "Add Task" : "Update Task")}
          </button>
        </div>
      </form>
    </div>
  );
}