/**
 * Smart Web Task Manager - JavaScript Logic
 * Governing navigation scroll states, dynamic task manager dashboard (CRUD + LocalStorage),
 * interactive image gallery filter system, lightbox modal, and live form validation.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Navigation Bar & Responsive Mobile Menu
       ========================================================================== */
    const navbar = document.getElementById('navbar');
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const navLinks = document.getElementById('nav-links');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section');

    // Sticky Navbar shadow & height transition on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        highlightNavOnScroll();
    });

    // Mobile Hamburger Toggle
    hamburgerMenu.addEventListener('click', () => {
        hamburgerMenu.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when link is clicked
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            hamburgerMenu.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // Highlight current section in navbar
    function highlightNavOnScroll() {
        let scrollPosition = window.scrollY + 100; // Offset for sticky navbar

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${sectionId}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }

    /* ==========================================================================
       2. Toast Notifications Helper
       ========================================================================== */
    const toastContainer = document.getElementById('toast-container');

    function showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconClass = 'fa-solid fa-circle-info';
        if (type === 'success') iconClass = 'fa-solid fa-circle-check';
        if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';

        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="toast-body">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        toastContainer.appendChild(toast);

        // Remove toast from DOM after animations complete (4s duration)
        setTimeout(() => {
            toast.style.animation = 'toastSlideIn 0.3s reverse forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3700);
    }

    /* ==========================================================================
       3. Smart Task Manager App (To-Do List)
       ========================================================================== */
    const taskForm = document.getElementById('task-form');
    const taskNameInput = document.getElementById('task-name');
    const taskCategorySelect = document.getElementById('task-category');
    const taskPrioritySelect = document.getElementById('task-priority');
    const taskDateInput = document.getElementById('task-date');
    const tasksContainer = document.getElementById('tasks-container');
    const noTasksState = document.getElementById('no-tasks-state');
    
    // Statistics elements
    const statTotal = document.getElementById('stat-total');
    const statCompleted = document.getElementById('stat-completed');
    const statPending = document.getElementById('stat-pending');
    const progressPercentage = document.getElementById('progress-percentage');
    const progressBar = document.getElementById('progress-bar');
    
    // Filtering elements
    const filterTabs = document.querySelectorAll('.filter-tab');
    let currentFilter = 'All';

    // Set default due date to tomorrow's date for ease of use
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    taskDateInput.value = tomorrowStr;
    taskDateInput.min = new Date().toISOString().split('T')[0]; // Prevent past dates for new tasks

    // Load tasks from LocalStorage or initialize with sample data if empty
    let tasks = JSON.parse(localStorage.getItem('smart_task_manager_tasks'));
    if (!tasks || tasks.length === 0) {
        tasks = [
            {
                id: 1,
                name: 'Complete intermediate web developer roadmap design',
                category: 'Creative',
                priority: 'High',
                dueDate: tomorrowStr,
                completed: true
            },
            {
                id: 2,
                name: 'Implement local storage integrations & script validation templates',
                category: 'Work',
                priority: 'Medium',
                dueDate: tomorrowStr,
                completed: false
            },
            {
                id: 3,
                name: 'Submit initial review reports for Smart Task Manager dashboard',
                category: 'Personal',
                priority: 'Low',
                dueDate: tomorrowStr,
                completed: false
            }
        ];
        saveTasks();
    }

    // Save tasks to LocalStorage
    function saveTasks() {
        localStorage.setItem('smart_task_manager_tasks', JSON.stringify(tasks));
    }

    // Calculate and update Statistics Dashboard
    function updateDashboardStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        statTotal.textContent = total;
        statCompleted.textContent = completed;
        statPending.textContent = pending;
        progressPercentage.textContent = `${percentage}%`;
        progressBar.style.width = `${percentage}%`;
    }

    // Format task date nicely
    function formatTaskDate(dateStr) {
        const date = new Date(dateStr);
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    // Check if task is overdue (date is before today and not completed)
    function isOverdue(dueDateStr, completed) {
        if (completed) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dueDateStr);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate < today;
    }

    // Render Tasks list
    function renderTasks() {
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'All') return true;
            return task.category === currentFilter;
        });

        // Clear previous content (excluding the no-tasks template state)
        tasksContainer.innerHTML = '';

        if (filteredTasks.length === 0) {
            tasksContainer.appendChild(noTasksState);
            noTasksState.style.display = 'flex';
            updateDashboardStats();
            return;
        }

        noTasksState.style.display = 'none';

        filteredTasks.forEach(task => {
            const card = document.createElement('div');
            const priorityClass = `priority-${task.priority.toLowerCase()}`;
            const categoryClass = task.category.toLowerCase();
            const completedClass = task.completed ? 'completed' : '';
            const overdueCheck = isOverdue(task.dueDate, task.completed);
            
            card.className = `task-card ${priorityClass} ${completedClass}`;
            card.setAttribute('data-id', task.id);

            card.innerHTML = `
                <div class="task-card-header">
                    <span class="category-tag ${categoryClass}">${task.category}</span>
                    <span class="priority-badge ${task.priority.toLowerCase()}">
                        <i class="fa-solid fa-circle"></i> ${task.priority}
                    </span>
                </div>
                <div class="task-card-body">
                    <h4>${escapeHTML(task.name)}</h4>
                    <div class="due-date ${overdueCheck ? 'overdue' : ''}">
                        <i class="fa-regular fa-clock"></i>
                        <span>Due: ${formatTaskDate(task.dueDate)} ${overdueCheck ? '(Overdue)' : ''}</span>
                    </div>
                </div>
                <div class="task-card-actions">
                    <button class="action-checkbox-btn" aria-label="Toggle task completed state">
                        <span class="check-icon-circle">
                            <i class="fa-solid fa-check"></i>
                        </span>
                        <span>${task.completed ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                    <button class="delete-task-btn" aria-label="Delete this task">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;

            // Event Listeners for actions
            const completeBtn = card.querySelector('.action-checkbox-btn');
            completeBtn.addEventListener('click', () => toggleTaskCompleted(task.id));

            const deleteBtn = card.querySelector('.delete-task-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            tasksContainer.appendChild(card);
        });

        updateDashboardStats();
    }

    // Helper to escape HTML to prevent XSS in task input
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Add new Task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = taskNameInput.value.trim();
        const category = taskCategorySelect.value;
        const priority = taskPrioritySelect.value;
        const dueDate = taskDateInput.value;

        if (!name || !dueDate) {
            showToast('Submission Error', 'Please complete all task form fields.', 'error');
            return;
        }

        const newTask = {
            id: Date.now(),
            name,
            category,
            priority,
            dueDate,
            completed: false
        };

        tasks.unshift(newTask);
        saveTasks();
        renderTasks();

        // Reset Inputs
        taskNameInput.value = '';
        taskDateInput.value = tomorrowStr;

        showToast('Task Created', `"${name.substring(0, 20)}${name.length > 20 ? '...' : ''}" successfully added.`, 'success');
    });

    // Toggle Complete state
    function toggleTaskCompleted(id) {
        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            saveTasks();
            renderTasks();
            
            const isNowCompleted = tasks[taskIndex].completed;
            if (isNowCompleted) {
                showToast('Task Completed', 'Excellent job tracking and finishing your task!', 'success');
            } else {
                showToast('Task Reopened', 'Task marked back to active.', 'info');
            }
        }
    }

    // Delete Task
    function deleteTask(id) {
        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            const taskName = tasks[taskIndex].name;
            
            // Add visual fade animation to card before removal
            const cardElement = document.querySelector(`.task-card[data-id="${id}"]`);
            if (cardElement) {
                cardElement.style.transform = 'scale(0.9) translateY(10px)';
                cardElement.style.opacity = '0';
                cardElement.style.transition = 'all 0.3s ease';
            }

            setTimeout(() => {
                tasks.splice(taskIndex, 1);
                saveTasks();
                renderTasks();
                showToast('Task Deleted', `"${taskName.substring(0, 15)}..." removed.`, 'info');
            }, 300);
        }
    }

    // Task list filtering tabs click trigger
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            renderTasks();
        });
    });

    // Initial render of tasks
    renderTasks();


    /* ==========================================================================
       4. Productivity Images Gallery & Lightbox Modal
       ========================================================================== */
    const galleryTabs = document.querySelectorAll('.gallery-filter-tab');
    const galleryCards = document.querySelectorAll('.gallery-card');
    
    // Lightbox modal elements
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCategory = document.getElementById('lightbox-category');
    const lightboxTitle = document.getElementById('lightbox-title');

    // Gallery Category Filtering
    galleryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            galleryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const filterValue = tab.getAttribute('data-gallery-filter');

            galleryCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // Add fade animation transition logic
                card.style.transform = 'scale(0.95)';
                card.style.opacity = '0';
                card.style.transition = 'all 0.25s ease';

                setTimeout(() => {
                    if (filterValue === 'all' || category === filterValue) {
                        card.classList.remove('hide');
                        setTimeout(() => {
                            card.style.transform = 'scale(1)';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.classList.add('hide');
                    }
                }, 250);
            });
        });
    });

    // Lightbox triggers
    galleryCards.forEach(card => {
        const trigger = card.querySelector('.lightbox-trigger');
        if (trigger) {
            trigger.addEventListener('click', (e) => {
                e.stopPropagation(); // Avoid triggering card links
                const img = card.querySelector('img');
                const title = card.querySelector('.gallery-card-title').textContent;
                const cat = card.querySelector('.gallery-card-category').textContent;

                // Load modal content
                lightboxImage.src = img.src;
                lightboxImage.alt = img.alt;
                lightboxCategory.textContent = cat;
                lightboxTitle.textContent = title;

                // Open modal
                lightboxModal.classList.add('show');
                lightboxModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden'; // Stop background scrolling
            });
        }
    });

    // Close Lightbox functions
    function closeLightbox() {
        lightboxModal.classList.remove('show');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Resume background scrolling
        setTimeout(() => {
            lightboxImage.src = '';
            lightboxImage.alt = '';
        }, 300);
    }

    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close modal on backdrop click
    lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('show')) {
            closeLightbox();
        }
    });


    /* ==========================================================================
       5. Contact Form with Live JavaScript Validation
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const contactName = document.getElementById('contact-name');
    const contactEmail = document.getElementById('contact-email');
    const contactSubject = document.getElementById('contact-subject');
    const contactMessage = document.getElementById('contact-message');

    // Validation patterns
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Live validation listener helper
    function setLiveValidation(inputElement, validationFn) {
        // Trigger on input typing
        inputElement.addEventListener('input', () => {
            validationFn(inputElement, false);
        });

        // Trigger visual errors on blur (user tab-out)
        inputElement.addEventListener('blur', () => {
            validationFn(inputElement, true);
        });
    }

    // Validation definitions
    function validateName(input, showFeedback) {
        const val = input.value.trim();
        const isValid = val.length >= 3;
        updateFieldClass(input, isValid, showFeedback);
        return isValid;
    }

    function validateEmail(input, showFeedback) {
        const val = input.value.trim();
        const isValid = emailRegex.test(val);
        updateFieldClass(input, isValid, showFeedback);
        return isValid;
    }

    function validateSubject(input, showFeedback) {
        const val = input.value.trim();
        const isValid = val.length >= 4;
        updateFieldClass(input, isValid, showFeedback);
        return isValid;
    }

    function validateMessage(input, showFeedback) {
        const val = input.value.trim();
        const isValid = val.length >= 15;
        updateFieldClass(input, isValid, showFeedback);
        return isValid;
    }

    // Class toggling helper based on check
    function updateFieldClass(input, isValid, showFeedback) {
        const group = input.closest('.form-group');
        
        if (isValid) {
            group.classList.remove('error');
            group.classList.add('success');
        } else {
            group.classList.remove('success');
            // Only add error classes if explicitly requested (e.g. blur or submission checks)
            if (showFeedback) {
                group.classList.add('error');
            } else {
                group.classList.remove('error');
            }
        }
    }

    // Bind Live validations
    setLiveValidation(contactName, validateName);
    setLiveValidation(contactEmail, validateEmail);
    setLiveValidation(contactSubject, validateSubject);
    setLiveValidation(contactMessage, validateMessage);

    // Form Submission check
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Run validation on all fields forcing error visual updates
        const isNameValid = validateName(contactName, true);
        const isEmailValid = validateEmail(contactEmail, true);
        const isSubjectValid = validateSubject(contactSubject, true);
        const isMessageValid = validateMessage(contactMessage, true);

        const isFormValid = isNameValid && isEmailValid && isSubjectValid && isMessageValid;

        if (!isFormValid) {
            showToast('Validation Error', 'Please correct the errors in the form before sending.', 'error');
            return;
        }

        // Mock message delivery
        const nameText = contactName.value.trim();
        
        // Success Toast
        showToast('Message Transmitted', `Thank you, ${nameText}. Your message has been sent successfully.`, 'success');

        // Reset the form
        contactForm.reset();
        
        // Remove validation classes from form-groups
        const groups = contactForm.querySelectorAll('.form-group');
        groups.forEach(group => {
            group.classList.remove('success', 'error');
        });
    });

});
