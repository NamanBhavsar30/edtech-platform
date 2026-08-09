// Global state
let currentUser = null;
let courses = [];
let filteredCourses = [];

// DOM elements
const elements = {
    coursesGrid: document.getElementById('coursesGrid'),
    authModal: document.getElementById('authModal'),
    courseModal: document.getElementById('courseModal'),
    loginBtn: document.getElementById('loginBtn'),
    signupBtn: document.getElementById('signupBtn'),
    loginForm: document.getElementById('loginForm'),
    signupForm: document.getElementById('signupForm'),
    dashboard: document.getElementById('dashboard'),
    progressFill: document.getElementById('progressFill'),
    progressText: document.getElementById('progressText'),
    certificates: document.getElementById('certificates'),
    hours: document.getElementById('hours'),
    streak: document.getElementById('streak')
};

// Mock courses data
const mockCourses = [
    { id: 1, title: "Complete Web Development", category: "web", instructor: "John Doe", duration: "45h", level: "All", rating: 4.9, price: "$99", icon: "💻", image: "web" },
    { id: 2, title: "React Native Mobile Apps", category: "mobile", instructor: "Sarah Lee", duration: "32h", level: "Intermediate", rating: 4.8, price: "$79", icon: "📱", image: "mobile" },
    { id: 3, title: "UI/UX Design Mastery", category: "design", instructor: "Mike Chen", duration: "28h", level: "Beginner", rating: 4.7, price: "$69", icon: "🎨", image: "design" },
    { id: 4, title: "Digital Marketing Pro", category: "business", instructor: "Emily Davis", duration: "22h", level: "All", rating: 4.9, price: "$49", icon: "📈", image: "business" },
    { id: 5, title: "Advanced JavaScript", category: "web", instructor: "Alex Kim", duration: "18h", level: "Advanced", rating: 4.8, price: "$59", icon: "⚡", image: "web" },
    { id: 6, title: "Flutter Development", category: "mobile", instructor: "Lisa Wong", duration: "40h", level: "Intermediate", rating: 4.9, price: "$89", icon: "🦋", image: "mobile" }
];

// Initialize app
document.addEventListener('DOMContentLoaded', function () {
    courses = mockCourses;
    filteredCourses = courses;

    initEventListeners();
    renderCourses();
    animateCounters();
    checkAuth();
    updateNav();
});

// Event listeners
function initEventListeners() {
    // Navigation
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            target?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Auth modal
    elements.loginBtn.addEventListener('click', () => openModal('login'));
    elements.signupBtn.addEventListener('click', () => openModal('signup'));

    document.querySelectorAll('.modal-close').forEach(close => {
        close.addEventListener('click', closeModal);
    });

    // Auth tabs
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const target = e.currentTarget.dataset.tab;
            switchTab(target);
        });
    });

    // Auth forms
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.signupForm.addEventListener('submit', handleSignup);

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterCourses(e.currentTarget.dataset.filter);
        });
    });

    // Course cards
    document.addEventListener('click', (e) => {
        if (e.target.closest('.course-card')) {
            const courseId = parseInt(e.target.closest('.course-card').dataset.id);
            openCourseModal(courseId);
        }
    });

    // Close modals on outside click
    [elements.authModal, elements.courseModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    });

    // Mobile menu
    document.querySelector('.mobile-menu').addEventListener('click', toggleMobileMenu);
}

// Auth functions
function handleLogin(e) {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    // Simulate API call
    setTimeout(() => {
        const user = {
            id: 1,
            name: email.split('@')[0],
            email,
            progress: 65,
            certificates: 12,
            hours: 45,
            streak: 7
        };
        setUser(user);
        closeModal();
        showToast('Welcome back!', 'success');
    }, 800);
}

function handleSignup(e) {
    e.preventDefault();
    const name = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;

    setTimeout(() => {
        const user = {
            id: Date.now(),
            name,
            email,
            progress: 0,
            certificates: 0,
            hours: 0,
            streak: 0
        };
        setUser(user);
        closeModal();
        showToast('Account created successfully!', 'success');
    }, 800);
}

function setUser(user) {
    currentUser = user;
    localStorage.setItem('user', JSON.stringify(user));
    updateDashboard();
    updateNav();
}

function checkAuth() {
    const saved = localStorage.getItem('user');
    if (saved) {
        currentUser = JSON.parse(saved);
        updateDashboard();
        updateNav();
    }
}

function updateNav() {
    const navActions = document.querySelector('.nav-actions');
    if (currentUser) {
        navActions.innerHTML = `
            <span class="user-greeting">Hi, ${currentUser.name}!</span>
            <button class="btn-primary" id="dashboardBtn">Dashboard</button>
            <button class="btn-login" id="logoutBtn">Logout</button>
        `;

        document.getElementById('dashboardBtn')?.addEventListener('click', () => {
            elements.dashboard.scrollIntoView({ behavior: 'smooth' });
        });

        document.getElementById('logoutBtn')?.addEventListener('click', logout);
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    elements.dashboard.classList.add('hidden');
    updateNav();
    showToast('Logged out successfully', 'info');
}

// Course functions
function renderCourses(coursesToRender = filteredCourses) {
    elements.coursesGrid.innerHTML = coursesToRender.map(course => `
        <div class="course-card" data-id="${course.id}" data-category="${course.category}">
            <div class="course-image">${course.icon}</div>
            <div class="course-content">
                <h3 class="course-title">${course.title}</h3>
                <div class="course-meta">
                    <span><i class="fas fa-user"></i> ${course.instructor}</span>
                    <span><i class="fas fa-clock"></i> ${course.duration}</span>
                    <span class="level">${course.level}</span>
                </div>
                <div class="course-footer">
                    <div class="rating">
                        <i class="fas fa-star"></i>
                        ${course.rating}
                    </div>
                    <div class="price">${course.price}</div>
                </div>
            </div>
        </div>
    `).join('');
}

function filterCourses(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (category === 'all') {
        filteredCourses = courses;
    } else {
        filteredCourses = courses.filter(course => course.category === category);
    }

    renderCourses();
}

function openCourseModal(courseId) {
    const course = courses.find(c => c.id === courseId);
    elements.courseModal.querySelector('.course-preview').innerHTML = `
        <div class="course-header">
            <div class="course-image-large">${course.icon}</div>
            <div>
                <h2>${course.title}</h2>
                <div class="course-meta-large">
                    <span><i class="fas fa-user"></i> ${course.instructor}</span>
                    <span><i class="fas fa-clock"></i> ${course.duration}</span>
                    <span class="level">${course.level}</span>
                </div>
            </div>
        </div>
        <div class="course-details">
            <h3>Course Overview</h3>
            <p>Master ${course.title.toLowerCase()} with hands-on projects and expert guidance. Perfect for beginners to advanced learners.</p>
            <div class="course-price-large">${course.price} <span class="original-price">$199</span></div>
            <button class="btn-primary full-width enroll-btn">Enroll Now</button>
        </div>
    `;
    elements.courseModal.style.display = 'flex';
}

// Modal functions
function openModal(tab = 'login') {
    switchTab(tab);
    elements.authModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    elements.authModal.style.display = 'none';
    elements.courseModal.style.display = 'none';
    document.body.style.overflow = '';
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));

    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(tab === 'login' ? 'loginForm' : 'signupForm').classList.add('active');
}

// Dashboard
function updateDashboard() {
    if (currentUser) {
        elements.dashboard.classList.remove('hidden');
        elements.progressFill.style.width = `${currentUser.progress}%`;
        elements.progressText.textContent = `${currentUser.progress}%`;
        elements.certificates.textContent = currentUser.certificates;
        elements.hours.textContent = currentUser.hours;
        elements.streak.textContent = currentUser.streak;
    }
}

// Animations
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const increment = target / 100;
        let current = 0;

        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('mobile-open');
}

// Add toast CSS dynamically
const toastCSS = `
.toast {
    position: fixed;
    top: 100px;
    right: 20px;
    padding: 1rem 1.5rem;
    border-radius: 12px;
    color: white;
    font-weight: 600;
    z-index: 3000;
    transform: translateX(40    0px);
    transition: var(--transition);
    box-shadow: var(--shadow-lg);
}
.toast-success { background: #48bb78; }
.toast-error { background: #f56565; }
.toast-info { background: #4299e1; }
.toast.show { transform: translateX(0); }
.user-greeting {
    font-weight: 600;
    color: var(--text-dark);
    font-size: 0.9rem;
}
`;

const style = document.createElement('style');
style.textContent = toastCSS;
document.head.appendChild(style);