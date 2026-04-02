// app.js

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const taskCount = document.getElementById('taskCount');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const dateDisplay = document.getElementById('dateDisplay');

    // Display Current Date
    const setDate = () => {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    };

    setDate();

    // State initialization from localStorage
    let tasks = JSON.parse(localStorage.getItem('premium-tasks')) || [];

    // Persist data
    const saveTasks = () => {
        localStorage.setItem('premium-tasks', JSON.stringify(tasks));
    };

    // Helper to prevent XSS attacks
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    };

    // Render loop
    const renderTasks = () => {
        taskList.innerHTML = '';
        
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <li style="text-align: center; color: var(--text-muted); padding: 2rem 0; opacity: 0.7;">
                    <i class="fas fa-clipboard-list" style="font-size: 2rem; margin-bottom: 0.5rem; display: block;"></i>
                    No tasks yet. Add one above!
                </li>
            `;
        }

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            
            li.innerHTML = `
                <input type="checkbox" class="custom-checkbox" aria-label="Toggle completion" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${escapeHTML(task.text)}</span>
                <button class="delete-btn" aria-label="Delete Task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;

            // Event Listeners for new elements
            const checkbox = li.querySelector('.custom-checkbox');
            checkbox.addEventListener('change', () => toggleTask(task.id, li));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

            taskList.appendChild(li);
        });

        updateFooter();
    };

    const updateFooter = () => {
        const remaining = tasks.filter(t => !t.completed).length;
        taskCount.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
        
        // Show/hide clear button based on completed tasks
        const hasCompleted = tasks.some(t => t.completed);
        clearAllBtn.style.display = hasCompleted ? 'block' : 'none';
    };

    // Add a new task
    const addTask = () => {
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Reset input
        taskInput.value = '';
        taskInput.focus();
    };

    // Toggle task completion status
    const toggleTask = (id, liElement) => {
        tasks = tasks.map(task => {
            if (task.id === id) {
                const isCompleted = !task.completed;
                if (isCompleted) {
                    liElement.classList.add('completed');
                } else {
                    liElement.classList.remove('completed');
                }
                return { ...task, completed: isCompleted };
            }
            return task;
        });

        saveTasks();
        updateFooter();
    };

    // Delete a task (with animation)
    const deleteTask = (id, liElement) => {
        // Add exit animation class
        liElement.classList.add('deleting');
        
        // Wait for animation to finish before removing from DOM/State
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 300); // matches CSS animation duration
    };

    // Clear all completed tasks
    const clearCompleted = () => {
        const completedItems = taskList.querySelectorAll('.task-item.completed');
        
        // Animate all completed items out
        completedItems.forEach(item => {
            item.classList.add('deleting');
        });

        setTimeout(() => {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
        }, 300);
    };

    // Event Listeners
    addBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    clearAllBtn.addEventListener('click', clearCompleted);

    // Run initial render
    renderTasks();
});
