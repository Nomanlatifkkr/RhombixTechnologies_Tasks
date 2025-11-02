import { useState } from "react";
import TaskList from "../components/TaskList";
import TaskForm from "../components/TaskForm";
import Modal from "../components/Modal";
import { FaPlus, FaTasks } from "react-icons/fa";

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("add"); // "add" or "edit"
  const [selectedTask, setSelectedTask] = useState(null);

  const openAddModal = () => {
    setModalType("add");
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setModalType("edit");
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const refreshTasks = () => {
    // Instead of reloading, we'll use state updates
    window.dispatchEvent(new Event('taskUpdated'));
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FaTasks className="text-4xl text-blue-600 animate-bounce" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Advanced Task Manager
          </h1>
        </div>
        <p className="text-gray-600">Organize your life, one task at a time ✨</p>
      </div>

      {/* Add Task Button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <FaPlus className="text-sm" />
          Add New Task
        </button>
      </div>

      {/* Task List */}
      <TaskList onEditTask={openEditModal} />

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <TaskForm
          task={selectedTask}
          type={modalType}
          onClose={() => setIsModalOpen(false)}
          refreshTasks={refreshTasks}
        />
      </Modal>
    </div>
  );
}