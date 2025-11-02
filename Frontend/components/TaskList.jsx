import { useEffect, useState } from "react";
import api from "../Lib/axios";
import { 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaCheck, 
  FaClock, 
  FaCalendarAlt,
  FaFire,
  FaExclamation,
  FaLeaf,
  FaBalanceScale
} from "react-icons/fa";

export default function TaskList({ onEditTask }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewTask, setViewTask] = useState(null);
  const [filterPriority, setFilterPriority] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const fetchTasks = async () => {
    try {
      const res = await api.get("/api/tasks");
      setTasks(res.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = async (id, completed) => {
    try {
      await api.put(`/api/tasks/${id}`, { completed: !completed });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    
    try {
      await api.delete(`/api/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // Priority configuration with React Icons
  const priorityConfig = {
    high: {
      icon: <FaFire className="text-red-500" />,
      color: "border-l-red-500 bg-red-50",
      label: "High Priority",
      textColor: "text-red-600"
    },
    medium: {
      icon: <FaExclamation className="text-yellow-500" />,
      color: "border-l-yellow-500 bg-yellow-50", 
      label: "Medium Priority",
      textColor: "text-yellow-600"
    },
    low: {
      icon: <FaLeaf className="text-green-500" />,
      color: "border-l-green-500 bg-green-50",
      label: "Low Priority",
      textColor: "text-green-600"
    }
  };

  const getPriorityConfig = (priority) => {
    return priorityConfig[priority] || {
      icon: <FaBalanceScale className="text-gray-500" />,
      color: "border-l-gray-500 bg-gray-50",
      label: "No Priority",
      textColor: "text-gray-600"
    };
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = tasks
    .filter(task => {
      const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
      return matchesPriority;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "priority":
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case "dueDate":
          return new Date(a.dueDate || '9999-12-31') - new Date(b.dueDate || '9999-12-31');
        default:
          return 0;
      }
    });

  useEffect(() => {
    fetchTasks();
    
    const handleTaskUpdate = () => fetchTasks();
    window.addEventListener('taskUpdated', handleTaskUpdate);
    
    return () => window.removeEventListener('taskUpdated', handleTaskUpdate);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter and Sort Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Priority Filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Priorities</option>
            <option value="high">🔥 High Priority</option>
            <option value="medium">⚠️ Medium Priority</option>
            <option value="low">🍃 Low Priority</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">By Priority</option>
            <option value="dueDate">By Due Date</option>
          </select>
        </div>
      </div>

      {/* Task View Modal */}
      {viewTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full transform transition-all duration-300 scale-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">Task Details</h3>
              <button
                onClick={() => setViewTask(null)}
                className="text-gray-500 hover:text-gray-700 text-xl transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${getPriorityConfig(viewTask.priority).color}`}>
                  {getPriorityConfig(viewTask.priority).icon}
                </div>
                <span className={`text-lg font-semibold ${viewTask.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                  {viewTask.title}
                </span>
                {viewTask.completed && (
                  <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm flex items-center gap-1">
                    <FaCheck className="text-xs" />
                    Completed
                  </div>
                )}
              </div>
              
              {viewTask.description && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Description:</h4>
                  <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{viewTask.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  {getPriorityConfig(viewTask.priority).icon}
                  <span className={getPriorityConfig(viewTask.priority).textColor}>
                    {viewTask.priority.charAt(0).toUpperCase() + viewTask.priority.slice(1)} Priority
                  </span>
                </div>
                
                {viewTask.dueDate && (
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-blue-500" />
                    <span>Due: {new Date(viewTask.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <FaClock className="text-gray-500" />
                  <span>Created: {new Date(viewTask.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => {
                    onEditTask(viewTask);
                    setViewTask(null);
                  }}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300 hover:scale-105 flex-1 justify-center"
                >
                  <FaEdit />
                  Edit Task
                </button>
                <button
                  onClick={() => setViewTask(null)}
                  className="flex items-center gap-2 border border-gray-300 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition-all duration-300 flex-1 justify-center"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task List */}
      {filteredAndSortedTasks.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            {tasks.length === 0 ? "No tasks yet" : "No tasks found"}
          </h3>
          <p className="text-gray-500">
            {tasks.length === 0 ? "Add your first task to get started!" : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        filteredAndSortedTasks.map((task) => {
          const priority = getPriorityConfig(task.priority);
          return (
            <div
              key={task._id}
              className={`bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-[1.02] border-l-4 ${priority.color}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {/* Completion Toggle */}
                  <button
                    onClick={() => toggleComplete(task._id, task.completed)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      task.completed 
                        ? 'bg-green-500 border-green-500 text-white shadow-lg' 
                        : 'border-gray-300 hover:border-green-500 hover:bg-green-50'
                    }`}
                  >
                    {task.completed && <FaCheck className="text-sm" />}
                  </button>

                  {/* Task Info */}
                  <div 
                    className="flex-1 cursor-pointer"
                    onClick={() => setViewTask(task)}
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <span className={`font-semibold ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                        {task.title}
                      </span>
                      <div className="flex items-center gap-1 text-sm">
                        {priority.icon}
                        <span className={priority.textColor}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                    
                    {task.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex gap-4 text-xs text-gray-500">
                      {task.dueDate && (
                        <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                          <FaCalendarAlt className="text-xs" />
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <FaClock className="text-xs" />
                        Created: {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 ml-4">
                  <button
                    onClick={() => setViewTask(task)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300 hover:scale-110"
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  
                  <button
                    onClick={() => onEditTask(task)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all duration-300 hover:scale-110"
                    title="Edit Task"
                  >
                    <FaEdit />
                  </button>
                  
                  <button
                    onClick={() => deleteTask(task._id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300 hover:scale-110"
                    title="Delete Task"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Results Count */}
      {filteredAndSortedTasks.length > 0 && (
        <div className="text-center text-sm text-gray-500">
          Showing {filteredAndSortedTasks.length} of {tasks.length} tasks
        </div>
      )}
    </div>
  );
}