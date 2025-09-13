import React, { useState, useEffect } from 'react';

// Main App Component
export default function TaskManager() {
    // --- STATE MANAGEMENT ---
    // State to hold the list of tasks
    const [tasks, setTasks] = useState([]);
    // State for the new task input field
    const [newTask, setNewTask] = useState('');
    // State to manage which tasks are being edited
    const [editingTaskId, setEditingTaskId] = useState(null);
    // State to hold the text for the task being edited
    const [editingTaskText, setEditingTaskText] = useState('');
    // State for filtering tasks (all, active, completed)
    const [filter, setFilter] = useState('all');

    // --- EFFECTS ---
    // Load tasks from localStorage when the component mounts
    useEffect(() => {
        try {
            const storedTasks = localStorage.getItem('tasks');
            if (storedTasks) {
                setTasks(JSON.parse(storedTasks));
            }
        } catch (error) {
            console.error("Failed to parse tasks from localStorage", error);
        }
    }, []);

    // Save tasks to localStorage whenever the tasks list changes
    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);


    // --- CRUD FUNCTIONS ---
    // Function to handle adding a new task
    const handleAddTask = (e) => {
        e.preventDefault();
        if (newTask.trim() === '') {
            alert("Task can't be empty!");
            return;
        }
        const newTaskObject = {
            id: Date.now(),
            text: newTask,
            completed: false
        };
        setTasks([newTaskObject, ...tasks]);
        setNewTask(''); // Clear the input field
    };

    // Function to toggle the completed status of a task
    const handleToggleComplete = (id) => {
        setTasks(
            tasks.map(task =>
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };

    // Function to handle deleting a task
    const handleDeleteTask = (id) => {
        if (window.confirm("Are you sure you want to delete this task?")) {
            setTasks(tasks.filter(task => task.id !== id));
        }
    };

    // Function to start editing a task
    const handleEditTask = (task) => {
        setEditingTaskId(task.id);
        setEditingTaskText(task.text);
    };

    // Function to save the edited task
    const handleSaveEdit = (e, id) => {
        e.preventDefault();
        if (editingTaskText.trim() === '') {
            alert("Task can't be empty!");
            return;
        }
        setTasks(
            tasks.map(task =>
                task.id === id ? { ...task, text: editingTaskText } : task
            )
        );
        setEditingTaskId(null);
        setEditingTaskText('');
    };


    // --- FILTERING LOGIC ---
    // Filter tasks based on the current filter state
    const filteredTasks = tasks.filter(task => {
        if (filter === 'completed') {
            return task.completed;
        }
        if (filter === 'active') {
            return !task.completed;
        }
        return true; // 'all'
    });

    // --- RENDER ---
    return (
        <div className="bg-slate-900 min-h-screen flex items-center justify-center font-sans p-4">
            <div className="w-full max-w-2xl bg-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 transform transition-all duration-500">
                
                {/* Header */}
                <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-wider">Task Manager</h1>
                    <p className="text-cyan-400 mt-2">Your daily task companion</p>
                </header>

                {/* Add Task Form */}
                <form onSubmit={handleAddTask} className="flex gap-3 mb-6">
                    <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Add a new task..."
                        className="flex-grow bg-slate-700 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                    />
                    <button type="submit" className="bg-cyan-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-cyan-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-800">
                        Add
                    </button>
                </form>

                {/* Filters */}
                <div className="flex justify-center gap-4 mb-6 bg-slate-700 p-2 rounded-lg">
                    <FilterButton filterType="all" currentFilter={filter} setFilter={setFilter} />
                    <FilterButton filterType="active" currentFilter={filter} setFilter={setFilter} />
                    <FilterButton filterType="completed" currentFilter={filter} setFilter={setFilter} />
                </div>
                
                {/* Task List */}
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                    {filteredTasks.length > 0 ? (
                        filteredTasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                editingTaskId={editingTaskId}
                                editingTaskText={editingTaskText}
                                setEditingTaskText={setEditingTaskText}
                                onToggleComplete={handleToggleComplete}
                                onDelete={handleDeleteTask}
                                onEdit={handleEditTask}
                                onSaveEdit={handleSaveEdit}
                            />
                        ))
                    ) : (
                        <p className="text-slate-500 text-center py-10">No tasks found. Add one above!</p>
                    )}
                </div>
            </div>
        </div>
    );
}


// --- SUB-COMPONENTS ---

// TaskItem Component for displaying a single task
function TaskItem({ task, editingTaskId, editingTaskText, setEditingTaskText, onToggleComplete, onDelete, onEdit, onSaveEdit }) {
    const isEditing = editingTaskId === task.id;

    return (
        <div className={`flex items-center bg-slate-700 p-4 rounded-xl transition-all duration-300 ${task.completed ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex-grow flex items-center gap-4">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleComplete(task.id)}
                    className="h-6 w-6 rounded border-gray-300 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                />
                {isEditing ? (
                    <form onSubmit={(e) => onSaveEdit(e, task.id)} className="flex-grow">
                         <input
                            type="text"
                            value={editingTaskText}
                            onChange={(e) => setEditingTaskText(e.target.value)}
                            className="bg-slate-600 text-white w-full rounded p-1 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            autoFocus
                        />
                    </form>
                ) : (
                    <span className={`flex-grow text-lg text-white ${task.completed ? 'line-through' : ''}`}>
                        {task.text}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-2 ml-4">
                 {isEditing ? (
                     <button onClick={(e) => onSaveEdit(e, task.id)} className="text-green-400 hover:text-green-300 transition-colors p-2 rounded-full hover:bg-slate-600">
                        <SaveIcon />
                    </button>
                 ) : (
                     <button onClick={() => onEdit(task)} className="text-yellow-400 hover:text-yellow-300 transition-colors p-2 rounded-full hover:bg-slate-600">
                        <EditIcon />
                    </button>
                 )}
                <button onClick={() => onDelete(task.id)} className="text-red-500 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-slate-600">
                    <DeleteIcon />
                </button>
            </div>
        </div>
    );
}

// FilterButton Component
function FilterButton({ filterType, currentFilter, setFilter }) {
    const isActive = filterType === currentFilter;
    return (
        <button
            onClick={() => setFilter(filterType)}
            className={`capitalize px-4 py-2 text-sm font-medium rounded-md transition-all duration-200
                ${isActive ? 'bg-cyan-500 text-white' : 'bg-transparent text-slate-400 hover:bg-slate-600 hover:text-white'}`}
        >
            {filterType}
        </button>
    );
}

// --- SVG ICONS ---
function EditIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
        </svg>
    );
}

function DeleteIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
    );
}

function SaveIcon() {
    return (
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    );
}
