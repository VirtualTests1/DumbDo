import { ToastManager } from './managers/toast.js';

// 语言配置
const translations = {
    en: {
        pageTitle: 'DumbDo - Stupidly Simple Todo List',
        headerTitle: 'DumbDo',
        placeholderTitle: 'Title',
        placeholderDesc: 'Details (optional)',
        addButton: 'Add',
        saveButton: 'Save',
        cancelButton: 'Cancel',
        confirmDelete: 'Are you sure you want to delete this task?',
        confirmDeleteSelected: 'Are you sure you want to delete the selected task?',
        clearCompletedConfirm: (count) => `Are you sure you want to delete ${count} completed task${count === 1 ? '' : 's'}?`,
        taskAdded: 'Task added',
        taskUpdated: 'Task updated',
        taskDeleted: 'Task deleted',
        taskCompleted: 'Task completed! 🎉',
        taskUncompleted: 'Task uncompleted',
        listRenamed: 'List renamed',
        listAdded: 'New list added',
        listDeleted: 'List deleted',
        clearedCompleted: (count) => `Cleared ${count} completed task${count === 1 ? '' : 's'}`,
        noCompletedToClear: 'No completed tasks to clear',
        failedToLoad: 'Failed to load todos',
        failedToSave: 'Failed to save todos',
        completed: 'Completed',
        newListName: 'Enter new list name:',
        deleteListConfirm: (name) => `Are you sure you want to delete "${name}" and all its tasks?`,
        cannotDeleteList: 'Cannot delete this list',
        selectList: 'Select todo list',
        renameList: 'Rename current list',
        addNewList: 'Add new list',
        toggleTheme: 'Toggle theme',
        toggleLanguage: 'Toggle language'
    },
    zh: {
        pageTitle: 'DumbDo - 简单的待办列表',
        headerTitle: 'DumbDo',
        placeholderTitle: '标题',
        placeholderDesc: '详情（可选）',
        addButton: '添加',
        saveButton: '保存',
        cancelButton: '取消',
        confirmDelete: '确定要删除这个任务吗？',
        confirmDeleteSelected: '确定要删除选中的任务吗？',
        clearCompletedConfirm: (count) => `确定要删除 ${count} 个已完成的任务吗？`,
        taskAdded: '任务已添加',
        taskUpdated: '任务已更新',
        taskDeleted: '任务已删除',
        taskCompleted: '任务已完成！🎉',
        taskUncompleted: '任务已取消完成',
        listRenamed: '列表已重命名',
        listAdded: '新列表已添加',
        listDeleted: '列表已删除',
        clearedCompleted: (count) => `已清除 ${count} 个已完成的任务`,
        noCompletedToClear: '没有已完成的任务需要清除',
        failedToLoad: '加载待办失败',
        failedToSave: '保存待办失败',
        completed: '已完成',
        newListName: '输入新列表名称：',
        deleteListConfirm: (name) => `确定要删除"${name}"及其所有任务吗？`,
        cannotDeleteList: '无法删除此列表',
        selectList: '选择待办列表',
        renameList: '重命名当前列表',
        addNewList: '添加新列表',
        toggleTheme: '切换主题',
        toggleLanguage: '切换语言'
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todoForm');
    const todoTitleInput = document.getElementById('todoTitleInput');
    const todoDescInput = document.getElementById('todoDescInput');
    const todoList = document.getElementById('todoList');
    const themeToggle = document.getElementById('themeToggle');
    const langToggle = document.getElementById('langToggle');
    const langText = document.getElementById('langText');
    const moonIcon = themeToggle.querySelector('.moon');
    const sunIcon = themeToggle.querySelector('.sun');
    const submitBtn = document.getElementById('submitBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const toastContainer = document.getElementById('toast-container');
    const toastManager = new ToastManager(toastContainer);
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const listSelector = document.getElementById('listSelector');
    const renameListBtn = document.getElementById('renameList');
    const deleteListBtn = document.getElementById('deleteList');
    const addListBtn = document.getElementById('addList');
    const headerTitle = document.getElementById('header-title');
    const pageTitle = document.getElementById('page-title');

    const listControls = document.getElementById('listControls');

    // Set up list selector event handlers once
    const selectorContainer = listSelector.parentElement;

    // Show/hide custom select on click
    function handleSelectorClick(e) {
        e.preventDefault();
        e.stopPropagation();
        const customSelect = selectorContainer.querySelector('.custom-select');
        if (customSelect) {
            const isHidden = customSelect.style.display === 'none' || !customSelect.style.display;
            customSelect.style.display = isHidden ? 'block' : 'none';
        }
    }

    // Hide custom select when clicking outside
    function handleOutsideClick(e) {
        const customSelect = selectorContainer.querySelector('.custom-select');
        if (customSelect && !selectorContainer.contains(e.target)) {
            customSelect.style.display = 'none';
        }
    }

    // Handle keyboard navigation
    function handleKeyboard(e) {
        const customSelect = selectorContainer.querySelector('.custom-select');
        if (customSelect) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                customSelect.style.display = customSelect.style.display === 'none' ? 'block' : 'none';
            } else if (e.key === 'Escape') {
                customSelect.style.display = 'none';
            }
        }
    }

    // Initialize dropdown event listeners after data is loaded
    function initializeDropdown() {
        listSelector.addEventListener('mousedown', handleSelectorClick);
        document.addEventListener('click', handleOutsideClick);
        listSelector.addEventListener('keydown', handleKeyboard);
    }

    // State
    let todos = {};
    let currentList = 'List 1';
    let editingTodo = null;
    let currentLang = localStorage.getItem('language') || 'en';

    // Language Management
    function updateLanguage() {
        const t = translations[currentLang];
        langText.textContent = currentLang === 'en' ? 'EN' : '中';
        
        todoTitleInput.placeholder = t.placeholderTitle;
        todoDescInput.placeholder = t.placeholderDesc;
        submitBtn.textContent = editingTodo ? t.saveButton : t.addButton;
        cancelEditBtn.textContent = t.cancelButton;
        
        listSelector.setAttribute('aria-label', t.selectList);
        renameListBtn.setAttribute('aria-label', t.renameList);
        addListBtn.setAttribute('aria-label', t.addNewList);
        themeToggle.setAttribute('aria-label', t.toggleTheme);
        langToggle.setAttribute('aria-label', t.toggleLanguage);
        
        renderTodos();
    }

    function toggleLanguage() {
        currentLang = currentLang === 'en' ? 'zh' : 'en';
        localStorage.setItem('language', currentLang);
        document.documentElement.setAttribute('data-lang', currentLang);
        updateLanguage();
    }

    // Auto-resize textarea
    function autoResize(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 300) + 'px';
    }

    // Initialize auto-resize for textareas
    function setupAutoResize() {
        const textareas = document.querySelectorAll('.auto-resize');
        textareas.forEach(textarea => {
            textarea.addEventListener('input', () => autoResize(textarea));
            autoResize(textarea);
        });
    }

    // Generate unique ID for todos
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Convert old data format to new format
    function convertDataFormat(oldData) {
        const newData = {};
        Object.entries(oldData).forEach(([listName, listTodos]) => {
            newData[listName] = listTodos.map(todo => {
                if (todo.id && todo.title !== undefined) {
                    return todo;
                }
                return {
                    id: generateId(),
                    title: todo.text,
                    description: '',
                    completed: todo.completed
                };
            });
        });
        return newData;
    }

    // List Management
    function initializeLists(data) {
        if (!data || Object.keys(data).length === 0) {
            todos = { 'List 1': [] };
            currentList = 'List 1';
        } else {
            const convertedData = {};
            Object.entries(data).forEach(([key, value]) => {
                if (/^\d+$/.test(key)) {
                    const newKey = `List ${Object.keys(convertedData).length + 1}`;
                    convertedData[newKey] = value;
                } else {
                    convertedData[key] = value;
                }
            });
            
            todos = convertDataFormat(convertedData);
            currentList = Object.keys(todos)[0];
        }
        
        updateListSelector();
        renderTodos();
    }

    function updateListSelector() {
        const t = translations[currentLang];
        const sortedKeys = Object.keys(todos).sort((a, b) => {
            if (a === 'List 1') return -1;
            if (b === 'List 1') return 1;
            return a.localeCompare(b);
        });
        
        listSelector.innerHTML = sortedKeys.map(listId => 
            `<option value="${listId}"${listId === currentList ? ' selected' : ''}>${listId}</option>`
        ).join('');
        
        const customSelect = document.createElement('div');
        customSelect.className = 'custom-select';
        customSelect.style.display = 'none';
        
        sortedKeys.forEach(listId => {
            const item = document.createElement('div');
            item.className = `list-item ${listId === 'List 1' ? 'list-1' : ''}`;
            item.dataset.value = listId;
            
            const nameSpan = document.createElement('span');
            nameSpan.textContent = listId;
            item.appendChild(nameSpan);
            
            if (listId !== 'List 1') {
                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'delete-btn';
                deleteBtn.setAttribute('aria-label', `Delete ${listId}`);
                deleteBtn.innerHTML = `
                    <svg viewBox="0 0 24 24">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                `;
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteList(listId);
                });
                item.appendChild(deleteBtn);
            }
            
            item.addEventListener('click', () => {
                if (listId !== currentList) {
                    switchList(listId);
                    customSelect.style.display = 'none';
                }
            });
            
            customSelect.appendChild(item);
        });
        
        const existingCustomSelect = selectorContainer.querySelector('.custom-select');
        if (existingCustomSelect) {
            const wasVisible = existingCustomSelect.style.display === 'block';
            selectorContainer.removeChild(existingCustomSelect);
            if (wasVisible) {
                customSelect.style.display = 'block';
            }
        }
        selectorContainer.appendChild(customSelect);
    }

    function switchList(listId) {
        currentList = listId;
        listSelector.value = listId;
        clearEditMode();
        renderTodos();
    }

    function addNewList() {
        const t = translations[currentLang];
        const listCount = Object.keys(todos).length + 1;
        const newListId = `List ${listCount}`;
        todos[newListId] = [];
        currentList = newListId;
        updateListSelector();
        renderTodos();
        saveTodos();
        toastManager.show(t.listAdded);
    }

    async function renameCurrentList() {
        const t = translations[currentLang];
        const newName = prompt(t.newListName, currentList);
        if (newName && newName.trim() && newName !== currentList && !todos[newName]) {
            const oldName = currentList;
            const oldTodos = { ...todos };
            
            try {
                todos[newName] = todos[currentList];
                delete todos[currentList];
                currentList = newName;
                
                updateListSelector();
                
                await saveTodos();
                toastManager.show(t.listRenamed);
            } catch (error) {
                todos = oldTodos;
                currentList = oldName;
                updateListSelector();
                toastManager.show(t.failedToSave, 'error', false, 5000);
            }
        }
    }

    async function deleteList(listId) {
        const t = translations[currentLang];
        if (Object.keys(todos).length <= 1 || listId === 'List 1') {
            toastManager.show(t.cannotDeleteList, 'error');
            return;
        }

        if (confirm(t.deleteListConfirm(listId))) {
            const oldTodos = { ...todos };
            try {
                delete todos[listId];
                
                if (listId === currentList) {
                    currentList = Object.keys(todos)[0];
                }
                
                updateListSelector();
                renderTodos();
                
                await saveTodos();
                toastManager.show(t.listDeleted);
            } catch (error) {
                todos = oldTodos;
                updateListSelector();
                renderTodos();
                toastManager.show(t.failedToSave, 'error', false, 5000);
            }
        }
    }

    // Enhanced fetch with auth headers
    async function fetchWithAuth(url, options = {}) {
        return fetch(url, options);
    }

    // Theme Management
    function updateThemeIcons() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        moonIcon.style.display = isDark ? 'none' : 'block';
        sunIcon.style.display = isDark ? 'block' : 'none';
    }

    // Load theme from localStorage on page load
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    updateThemeIcons();

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcons();
    });

    // Language Toggle
    langToggle.addEventListener('click', toggleLanguage);

    // Edit Mode
    function setEditMode(todo) {
        const t = translations[currentLang];
        editingTodo = todo;
        todoTitleInput.value = todo.title;
        todoDescInput.value = todo.description;
        submitBtn.textContent = t.saveButton;
        cancelEditBtn.style.display = 'inline-block';
        autoResize(todoTitleInput);
        autoResize(todoDescInput);
        todoTitleInput.focus();
        
        todoList.querySelectorAll('.todo-item').forEach(item => {
            if (item.dataset.id === todo.id) {
                item.classList.add('editing');
            } else {
                item.classList.remove('editing');
            }
        });
    }

    function clearEditMode() {
        const t = translations[currentLang];
        editingTodo = null;
        todoTitleInput.value = '';
        todoDescInput.value = '';
        submitBtn.textContent = t.addButton;
        cancelEditBtn.style.display = 'none';
        autoResize(todoTitleInput);
        autoResize(todoDescInput);
        
        todoList.querySelectorAll('.todo-item').forEach(item => {
            item.classList.remove('editing');
        });
    }

    cancelEditBtn.addEventListener('click', clearEditMode);

    // Truncate text for preview
    function truncateText(text, maxLength = 50) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    // Todo Management
    async function loadTodos() {
        try {
            const response = await fetchWithAuth('/api/todos');
            if (!response.ok) throw new Error('Failed to load todos');
            const data = await response.json();
            initializeLists(data);
            initializeDropdown();
        } catch (error) {
            const t = translations[currentLang];
            toastManager.show(t.failedToLoad, 'error', true);
            console.error(error);
        }
    }

    async function saveTodos() {
        try {
            const response = await fetchWithAuth('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(todos)
            });
            if (!response.ok) throw new Error('Failed to save todos');
            return true;
        } catch (error) {
            const t = translations[currentLang];
            toastManager.show(t.failedToSave, 'error');
            console.error(error);
            throw error;
        }
    }

    function createTodoElement(todo) {
        const t = translations[currentLang];
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''} ${editingTodo && editingTodo.id === todo.id ? 'editing' : ''}`;
        li.dataset.id = todo.id;
        
        if (!todo.completed) {
            li.draggable = true;
            li.setAttribute('data-todo-id', todo.id);
        }
        
        const titlePreview = truncateText(todo.title, 40);
        const descPreview = truncateText(todo.description, 60);
        
        li.innerHTML = `
            <div class="checkbox-wrapper">
                <input type="checkbox" ${todo.completed ? 'checked' : ''}>
            </div>
            <div class="todo-content">
                <span class="todo-title">${linkifyText(titlePreview)}</span>
                ${descPreview ? `<span class="todo-description">${linkifyText(descPreview)}</span>` : ''}
            </div>
            <button class="delete-btn" aria-label="Delete todo">×</button>
        `;

        const checkbox = li.querySelector('input');
        const checkboxWrapper = li.querySelector('.checkbox-wrapper');
        const todoContent = li.querySelector('.todo-content');
        const deleteBtn = li.querySelector('.delete-btn');
        
        checkboxWrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target === checkboxWrapper) {
                checkbox.checked = !checkbox.checked;
                todo.completed = checkbox.checked;
                renderTodos();
                saveTodos();
                toastManager.show(todo.completed ? t.taskCompleted : t.taskUncompleted);
            }
        });
        
        checkbox.addEventListener('change', (e) => {
            e.stopPropagation();
            todo.completed = checkbox.checked;
            renderTodos();
            saveTodos();
            toastManager.show(todo.completed ? t.taskCompleted : t.taskUncompleted);
        });

        // Click to edit - click on todo content to edit
        todoContent.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.tagName === 'A') return;
            setEditMode(todo);
        });

        // Also bind click to li as fallback
        li.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') return;
            if (e.target.tagName === 'INPUT') return;
            if (e.target.tagName === 'BUTTON') return;
            if (checkboxWrapper.contains(e.target)) return;
            if (deleteBtn.contains(e.target)) return;
            setEditMode(todo);
        });

        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(t.confirmDelete)) {
                li.remove();
                todos[currentList] = todos[currentList].filter(t => t.id !== todo.id);
                if (editingTodo && editingTodo.id === todo.id) {
                    clearEditMode();
                }
                renderTodos();
                saveTodos();
                toastManager.show(t.taskDeleted, 'error');
            }
        });

        // Drag and drop
        if (!todo.completed) {
            li.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', todo.id);
                li.classList.add('dragging');
                const dragImage = li.cloneNode(true);
                dragImage.style.position = 'absolute';
                dragImage.style.top = '-1000px';
                document.body.appendChild(dragImage);
                e.dataTransfer.setDragImage(dragImage, 0, 0);
                setTimeout(() => document.body.removeChild(dragImage), 0);
            });

            li.addEventListener('dragend', () => {
                li.classList.remove('dragging');
            });

            li.addEventListener('dragover', (e) => {
                e.preventDefault();
                const draggingItem = document.querySelector('.dragging');
                if (draggingItem && !li.classList.contains('dragging') && !todo.completed) {
                    const items = [...todoList.querySelectorAll('.todo-item:not(.completed)')];
                    const currentPos = items.indexOf(draggingItem);
                    const newPos = items.indexOf(li);
                    
                    if (currentPos !== newPos) {
                        const rect = li.getBoundingClientRect();
                        const midY = rect.top + rect.height / 2;
                        const mouseY = e.clientY;
                        
                        if (mouseY < midY) {
                            li.parentNode.insertBefore(draggingItem, li);
                        } else {
                            li.parentNode.insertBefore(draggingItem, li.nextSibling);
                        }
                        
                        const activeTodos = todos[currentList].filter(t => !t.completed);
                        const completedTodos = todos[currentList].filter(t => t.completed);
                        const newOrder = [...document.querySelectorAll('.todo-item:not(.completed)')].map(item => {
                            return activeTodos.find(t => t.id === item.getAttribute('data-todo-id'));
                        });
                        todos[currentList] = [...newOrder, ...completedTodos];
                        saveTodos();
                    }
                }
            });
        }

        return li;
    }

    function linkifyText(text) {
        const urlRegex = /(https?:\/\/[^\s)]+)([)\s]|$)/g;
        return text.replace(urlRegex, (match, url, endChar) => {
            return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${endChar}`;
        });
    }

    function renderTodos() {
        const t = translations[currentLang];
        todoList.innerHTML = '';
        const currentTodos = todos[currentList] || [];
        
        const activeTodos = currentTodos.filter(todo => !todo.completed);
        const completedTodos = currentTodos.filter(todo => todo.completed);
        
        const activeTodosContainer = document.createElement('div');
        activeTodosContainer.className = 'active-todos';
        activeTodosContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            const draggingItem = document.querySelector('.dragging');
            if (draggingItem) {
                const items = [...activeTodosContainer.querySelectorAll('.todo-item')];
                if (items.length === 0) {
                    activeTodosContainer.appendChild(draggingItem);
                }
            }
        });
        todoList.appendChild(activeTodosContainer);
        
        activeTodos.forEach(todo => {
            activeTodosContainer.appendChild(createTodoElement(todo));
        });
        
        if (activeTodos.length > 0 && completedTodos.length > 0) {
            const divider = document.createElement('li');
            divider.className = 'todo-divider';
            divider.textContent = t.completed;
            todoList.appendChild(divider);
        }
        
        completedTodos.forEach(todo => {
            todoList.appendChild(createTodoElement(todo));
        });
    }

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = translations[currentLang];
        const title = todoTitleInput.value.trim();
        const description = todoDescInput.value.trim();
        
        if (title) {
            if (editingTodo) {
                const todo = todos[currentList].find(t => t.id === editingTodo.id);
                if (todo) {
                    todo.title = title;
                    todo.description = description;
                    renderTodos();
                    saveTodos();
                    toastManager.show(t.taskUpdated);
                }
                clearEditMode();
            } else {
                const todo = { 
                    id: generateId(),
                    title, 
                    description, 
                    completed: false 
                };
                todos[currentList].push(todo);
                renderTodos();
                saveTodos();
                todoTitleInput.value = '';
                todoDescInput.value = '';
                autoResize(todoTitleInput);
                autoResize(todoDescInput);
                toastManager.show(t.taskAdded);
            }
        }
    });

    listSelector.addEventListener('change', (e) => {
        switchList(e.target.value);
    });

    renameListBtn.addEventListener('click', renameCurrentList);
    addListBtn.addEventListener('click', addNewList);

    // Clear completed tasks or delete selected todo
    clearCompletedBtn.addEventListener('click', () => {
        const t = translations[currentLang];
        
        // If editing a todo, delete the selected todo
        if (editingTodo) {
            if (confirm(t.confirmDeleteSelected)) {
                todos[currentList] = todos[currentList].filter(t => t.id !== editingTodo.id);
                clearEditMode();
                renderTodos();
                saveTodos();
                toastManager.show(t.taskDeleted);
            }
            return;
        }
        
        // Otherwise, clear completed tasks
        const currentTodos = todos[currentList];
        const completedCount = currentTodos.filter(todo => todo.completed).length;
        
        if (completedCount === 0) {
            toastManager.show(t.noCompletedToClear);
            return;
        }
        
        if (confirm(t.clearCompletedConfirm(completedCount))) {
            todos[currentList] = currentTodos.filter(todo => !todo.completed);
            renderTodos();
            saveTodos();
            toastManager.show(t.clearedCompleted(completedCount));
        }
    });

    const initialize = async () => {
        // Initialize language
        document.documentElement.setAttribute('data-lang', currentLang);
        updateLanguage();
        
        // Setup auto-resize
        setupAutoResize();
        
        fetch(`api/config`)
            .then(resp => resp.json())
            .then(config => {
                if (config.error) {
                    throw new Error(config.error);
                }

                pageTitle.textContent = config.siteTitle;
                headerTitle.textContent = config.siteTitle;
                if (listControls) listControls.style.display = config.singleList ? 'none' : '';

                loadTodos();
            })
            .catch(err => {
                console.error('Error loading site config:', err);
                toastManager.show(err, 'error', true);
            });

        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("/service-worker.js")
                .then((reg) => console.log("Service Worker registered:", reg.scope))
                .catch((err) => console.log("Service Worker registration failed:", err));
        }
    }

    initialize();
})
