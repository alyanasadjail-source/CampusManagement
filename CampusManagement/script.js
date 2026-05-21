// Campus Event Management System - JavaScript

// Global State Management
class CampusEventSystem {
    constructor() {
        this.currentUser = this.getCurrentUser();
        this.currentPage = 'home';
        this.events = this.getEvents();
        this.registrations = this.getRegistrations();
        this.announcements = this.getAnnouncements();
        this.attendance = this.getAttendance();
        this.feedback = this.getFeedback();
        this.notifications = this.getNotifications();
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.updateAuthUI();
        this.updateUI();
        if (!this.isLoggedIn()) {
            this.showNotification('Please login to access the system', 'info');
        } else {
            this.showNotification(`Welcome back, ${this.currentUser.name}!`, 'success');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                this.navigateToPage(page);
            });
        });

        // Mobile menu toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });

        // Modal controls
        const modalOverlay = document.getElementById('modalOverlay');
        const modalClose = document.getElementById('modalClose');
        
        modalClose.addEventListener('click', () => this.closeModal());
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) this.closeModal();
        });

        // Event search and filter
        const eventSearch = document.getElementById('eventSearch');
        const eventFilter = document.getElementById('eventFilter');
        
        if (eventSearch) {
            eventSearch.addEventListener('input', () => this.filterEvents());
        }
        if (eventFilter) {
            eventFilter.addEventListener('change', () => this.filterEvents());
        }

        // Admin tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchAdminTab(tab);
            });
        });

        // Calendar controls
        const prevMonth = document.getElementById('prevMonth');
        const nextMonth = document.getElementById('nextMonth');
        
        if (prevMonth) prevMonth.addEventListener('click', () => this.changeMonth(-1));
        if (nextMonth) nextMonth.addEventListener('click', () => this.changeMonth(1));

        // Authentication event listeners
        const loginBtn = document.getElementById('loginBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const loginForm = document.getElementById('loginForm');
        const loginModalOverlay = document.getElementById('loginModalOverlay');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                
                if (this.authenticateUser(username, password)) {
                    this.updateAuthUI();
                    this.closeLoginModal();
                    this.showNotification('Login successful!', 'success');
                    this.navigateToPage('dashboard');
                } else {
                    this.showNotification('Invalid username or password', 'error');
                }
            });
        }
        
        if (loginModalOverlay) {
            loginModalOverlay.addEventListener('click', (e) => {
                if (e.target === loginModalOverlay) {
                    this.closeLoginModal();
                }
            });
        }
    }

    // Navigation
    navigateToPage(page) {
        // Route protection
        if (page === 'admin') {
            if (!this.isLoggedIn()) {
                this.showNotification('Please login to access admin panel', 'warning');
                this.showLoginModal();
                return;
            }
            if (!this.isAdmin()) {
                this.showNotification('Admin access required', 'error');
                return;
            }
        }
        
        // For all other pages (dashboard, announcements), redirect to dashboard if not logged in
        if (!this.isLoggedIn() && page !== 'home' && page !== 'events') {
            this.showNotification('Please login to access this page', 'warning');
            this.showLoginModal();
            return;
        }

        // Remove all event backgrounds when navigating away from event details
        if (page !== 'event-details') {
            document.body.classList.remove('larong-pinoy-view', 'culture-dance-view', 'palaro-view', 'pubspeak-view', 'sciencefair-view', 'techy-view', 'zppsu-view');
        }

        // Hide all pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // Show selected page
        const targetPage = document.getElementById(page);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = page;
        }

        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });

        // Close mobile menu
        document.getElementById('navMenu').classList.remove('active');

        // Load page-specific data
        this.loadPageData(page);
    }

    // Load page-specific data
    loadPageData(page) {
        switch(page) {
            case 'home':
                this.loadHomePage();
                break;
            case 'events':
                this.loadEventsPage();
                break;
            case 'dashboard':
                this.loadDashboardPage();
                break;
            case 'announcements':
                this.loadAnnouncementsPage();
                break;
            case 'admin':
                this.loadAdminPage();
                break;
            case 'calendar':
                this.loadCalendarPage();
                break;
        }
    }

    // Local Storage Management
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUser = user;
    }

    // Authentication Methods
    authenticateUser(username, password) {
        // If username is "admin", login as admin regardless of password
        if (username.toLowerCase() === 'admin') {
            const adminUser = {
                id: 'admin_001',
                name: 'Admin User',
                email: 'admin@campus.edu',
                role: 'admin'
            };
            this.setCurrentUser(adminUser);
            return true;
        }
        
        // Otherwise, login as student regardless of username and password
        const studentUser = {
            id: 'student_001',
            name: username.charAt(0).toUpperCase() + username.slice(1), // Capitalize first letter
            email: `${username.toLowerCase()}@campus.edu`,
            role: 'student'
        };
        this.setCurrentUser(studentUser);
        return true;
    }

    loginWithDemo(role) {
        const demoUsers = {
            student: {
                id: 'student_001',
                name: 'John Student',
                email: 'student@campus.edu',
                role: 'student'
            },
            admin: {
                id: 'admin_001',
                name: 'Admin User',
                email: 'admin@campus.edu',
                role: 'admin'
            }
        };

        const user = demoUsers[role];
        if (user) {
            this.setCurrentUser(user);
            this.updateAuthUI();
            this.closeLoginModal();
            this.showNotification(`Logged in as ${user.name} (${user.role})`, 'success');
            this.navigateToPage('dashboard');
        }
    }

    logout() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.updateAuthUI();
        this.showNotification('Logged out successfully', 'info');
        this.navigateToPage('home');
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    updateAuthUI() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const navUserName = document.getElementById('navUserName');
        const adminLink = document.getElementById('adminLink');

        if (this.isLoggedIn()) {
            loginBtn.style.display = 'none';
            userMenu.style.display = 'block';
            navUserName.textContent = this.currentUser.name;
            
            if (this.isAdmin()) {
                adminLink.style.display = 'block';
            } else {
                adminLink.style.display = 'none';
            }
        } else {
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';
            adminLink.style.display = 'none';
        }
    }

    showLoginModal() {
        const loginModal = document.getElementById('loginModalOverlay');
        loginModal.style.display = 'flex';
    }

    closeLoginModal() {
        const loginModal = document.getElementById('loginModalOverlay');
        loginModal.style.display = 'none';
        document.getElementById('loginForm').reset();
    }

    getEvents() {
        const events = localStorage.getItem('events');
        return events ? JSON.parse(events) : this.getDefaultEvents();
    }

    setEvents(events) {
        localStorage.setItem('events', JSON.stringify(events));
        this.events = events;
    }

    getRegistrations() {
        const registrations = localStorage.getItem('registrations');
        return registrations ? JSON.parse(registrations) : [];
    }

    setRegistrations(registrations) {
        localStorage.setItem('registrations', JSON.stringify(registrations));
        this.registrations = registrations;
    }

    getAnnouncements() {
        const announcements = localStorage.getItem('announcements');
        return announcements ? JSON.parse(announcements) : this.getDefaultAnnouncements();
    }

    setAnnouncements(announcements) {
        localStorage.setItem('announcements', JSON.stringify(announcements));
        this.announcements = announcements;
    }

    getAttendance() {
        const attendance = localStorage.getItem('attendance');
        return attendance ? JSON.parse(attendance) : [];
    }

    setAttendance(attendance) {
        localStorage.setItem('attendance', JSON.stringify(attendance));
        this.attendance = attendance;
    }

    getFeedback() {
        const feedback = localStorage.getItem('feedback');
        return feedback ? JSON.parse(feedback) : [];
    }

    setFeedback(feedback) {
        localStorage.setItem('feedback', JSON.stringify(feedback));
        this.feedback = feedback;
    }

    getNotifications() {
        const notifications = localStorage.getItem('notifications');
        return notifications ? JSON.parse(notifications) : [];
    }

    setNotifications(notifications) {
        localStorage.setItem('notifications', JSON.stringify(notifications));
        this.notifications = notifications;
    }

    // Default Data
    getDefaultEvents() {
        return [
            {
                id: 'event_001',
                title: 'Annual Tech Symposium',
                description: 'Join us for a day of innovation and technology talks featuring industry experts and student presentations.',
                date: '2025-12-15',
                time: '09:00',
                location: 'Main Auditorium',
                category: 'Technology',
                capacity: 200,
                registered: 45,
                image: 'images/icon.png',
                organizer: 'Computer Science Department',
                status: 'upcoming'
            },
            {
                id: 'event_002',
                title: 'Cultural Festival',
                description: 'Experience diverse cultures through music, dance, food, and art from around the world.',
                date: '2025-11-20',
                time: '14:00',
                location: 'Campus Grounds',
                category: 'Cultural',
                capacity: 500,
                registered: 120,
                image: 'images/CultureDance.jpg',
                organizer: 'Student Affairs',
                status: 'completed'
            },
            {
                id: 'event_003',
                title: 'Pinoy Event Festival 2025',
                description: 'Celebrate Filipino culture, traditions, and heritage with various activities and performances.',
                date: '2025-12-10',
                time: '10:00',
                location: 'Sports Complex',
                category: 'Pinoy Event',
                capacity: 300,
                registered: 180,
                image: 'images/icon.png',
                organizer: 'Cultural Affairs Office',
                status: 'upcoming'
            },
            {
                id: 'event_004',
                title: 'Workshop: Public Speaking',
                description: 'Improve your public speaking skills with expert guidance and practical exercises.',
                date: '2025-11-08',
                time: '15:00',
                location: 'Conference Room A',
                category: 'Workshop',
                capacity: 30,
                registered: 28,
                image: 'images/PubSpeak.jpg',
                organizer: 'Communication Department',
                status: 'completed'
            },
            {
                id: 'event_005',
                title: 'Sports Tournament',
                description: 'Annual inter-department sports competition featuring basketball, volleyball, and badminton.',
                date: '2025-12-18',
                time: '08:00',
                location: 'Sports Complex',
                category: 'Sports',
                capacity: 150,
                registered: 95,
                image: 'images/Palaro.jpg',
                organizer: 'Physical Education Department',
                status: 'upcoming'
            },
            {
                id: 'event_006',
                title: 'Science Exhibition',
                description: 'Showcase of innovative student projects and scientific research from various departments.',
                date: '2025-11-22',
                time: '11:00',
                location: 'Science Building',
                category: 'Academic',
                capacity: 100,
                registered: 67,
                image: 'images/icon.png',
                organizer: 'Science Department',
                status: 'completed'
            }
        ];
    }

    getDefaultAnnouncements() {
        return [
            {
                id: 'ann_001',
                title: 'System Maintenance Notice',
                content: 'The event management system will undergo maintenance on December 5th from 2:00 AM to 4:00 AM. Service may be temporarily unavailable during this time.',
                date: '2024-11-24',
                priority: 'high',
                unread: true
            },
            {
                id: 'ann_002',
                title: 'New Event Registration Process',
                content: 'We have simplified the event registration process. Now you can register for events with just one click! Check out the improved user experience.',
                date: '2024-11-23',
                priority: 'medium',
                unread: true
            },
            {
                id: 'ann_003',
                title: 'Campus Safety Guidelines',
                content: 'Please review the updated campus safety guidelines for all indoor events. Mask wearing is recommended in crowded spaces.',
                date: '2024-11-22',
                priority: 'low',
                unread: false
            }
        ];
    }

    // Load Initial Data
    loadInitialData() {
        this.loadHomePage();
        this.loadEventsPage();
        this.loadDashboardPage();
        this.loadAnnouncementsPage();
        this.loadAdminPage();
    }

    // Home Page
    loadHomePage() {
        const eventsPreview = document.getElementById('homeEventsPreview');
        if (eventsPreview) {
            const upcomingEvents = this.events
                .filter(event => event.status === 'upcoming')
                .slice(0, 3);
            
            eventsPreview.innerHTML = upcomingEvents.map(event => `
                <div class="preview-event-card" onclick="system.viewEventDetails('${event.id}')">
                    <div class="preview-event-badge">${event.status}</div>
                    <div class="preview-event-header">
                        <div class="preview-event-icon">
                            <img src="${this.getEventImage(event.category, event.title)}" alt="${event.title}" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\'fas fa-${this.getEventIcon(event.category)}\\'></i>';">
                        </div>
                        <h3 class="preview-event-title">${event.title}</h3>
                    </div>
                    <div class="preview-event-meta">
                        <div class="preview-event-date">
                            <i class="fas fa-calendar-alt"></i>
                            <span>${this.formatDate(event.date)}</span>
                        </div>
                        <div class="preview-event-time">
                            <i class="fas fa-clock"></i>
                            <span>${event.time}</span>
                        </div>
                    </div>
                    <div class="preview-event-footer">
                        <span class="preview-event-category">${event.category}</span>
                        <div class="preview-event-action">
                            <span>View Details</span>
                            <i class="fas fa-arrow-right"></i>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // Events Page
    loadEventsPage() {
        const eventsGrid = document.getElementById('eventsGrid');
        if (eventsGrid) {
            eventsGrid.innerHTML = this.events.map(event => `
            <div class="event-card" onclick="system.viewEventDetails('${event.id}')">
                <div class="event-card-image">
                    <img src="${this.getEventImage(event.category, event.title)}" alt="${event.title}" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\'fas fa-${this.getEventIcon(event.category)}\\'></i>';">
                    <div class="event-badge">${event.status}</div>
                </div>
                <div class="event-card-content">
                    <h3 class="event-card-title">${event.title}</h3>
                    <div class="event-card-date">
                        <span><i class="fas fa-calendar-alt"></i> ${this.formatDate(event.date)}</span>
                        <span><i class="fas fa-clock"></i> ${event.time}</span>
                    </div>
                    <p class="event-card-description">${event.description}</p>
                    <div class="event-card-actions">
                        <span class="event-category">${event.category}</span>
                        <div class="event-stats">
                            <span><i class="fas fa-users"></i> ${event.registered}/${event.capacity}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        }
    }

    // Event Details
    viewEventDetails(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const isRegistered = this.registrations.some(r => 
            r.eventId === eventId && r.userId === this.currentUser.id
        );

        const eventDetailsContainer = document.getElementById('eventDetailsContainer');
        const eventImage = this.getEventImage(event.category, event.title);
        
        // Remove all event background classes first
        document.body.classList.remove('larong-pinoy-view', 'culture-dance-view', 'palaro-view', 'pubspeak-view', 'sciencefair-view', 'techy-view', 'zppsu-view');
        
        // Determine event type and apply appropriate background
        let backgroundClass = '';
        const title = event.title.toLowerCase();
        const category = event.category.toLowerCase();
        const image = event.image;
        
        if (title.includes('larong pinoy') || category.includes('larong pinoy') || image === 'images/larongpinoy.jpg') {
            backgroundClass = 'larong-pinoy-view';
        } else if (title.includes('culture') || title.includes('dance') || category.includes('culture') || category.includes('dance') || image === 'images/CultureDance.jpg') {
            backgroundClass = 'culture-dance-view';
        } else if (title.includes('palaro') || title.includes('sports') || category.includes('palaro') || category.includes('sports') || image === 'images/Palaro.jpg') {
            backgroundClass = 'palaro-view';
        } else if (title.includes('public speaking') || title.includes('speak') || category.includes('public speaking') || category.includes('speak') || image === 'images/PubSpeak.jpg') {
            backgroundClass = 'pubspeak-view';
        } else if (title.includes('science') || title.includes('fair') || category.includes('science') || category.includes('fair') || image === 'images/Sciencefair.jpg') {
            backgroundClass = 'sciencefair-view';
        } else if (title.includes('tech') || title.includes('technology') || category.includes('tech') || category.includes('technology') || image === 'images/techy.jpg') {
            backgroundClass = 'techy-view';
        } else if (title.includes('zppsu') || category.includes('zppsu') || image === 'images/zppsu.jpg') {
            backgroundClass = 'zppsu-view';
        }
        
        // Apply the background class if found
        if (backgroundClass) {
            document.body.classList.add(backgroundClass);
        }
        
        eventDetailsContainer.innerHTML = `
            <div class="event-details">
                <div class="event-hero">
                    <img src="${eventImage}" alt="${event.title}" class="event-hero-image" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\'fas fa-${this.getEventIcon(event.category)} event-hero-icon\\'></i>';">
                </div>
                
                <div class="event-header">
                    <h1>${event.title}</h1>
                    <div class="event-meta">
                        <span class="event-category">${event.category}</span>
                        <span class="event-status">${event.status}</span>
                    </div>
                </div>

                <div class="event-body">
                    <div class="event-info-grid">
                        <div class="info-item">
                            <i class="fas fa-calendar-alt"></i>
                            <div>
                                <h4>Date</h4>
                                <p>${this.formatDate(event.date)}</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <div>
                                <h4>Time</h4>
                                <p>${event.time}</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <div>
                                <h4>Location</h4>
                                <p>${event.location}</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-users"></i>
                            <div>
                                <h4>Capacity</h4>
                                <p>${event.registered} / ${event.capacity} registered</p>
                            </div>
                        </div>
                    </div>

                    <div class="event-section">
                        <h3>About This Event</h3>
                        <div class="event-description">
                            <p>${event.description}</p>
                        </div>
                    </div>

                    <div class="event-section">
                        <h3>Event Organizer</h3>
                        <div class="event-organizer">
                            <i class="fas fa-building"></i>
                            <p>${event.organizer}</p>
                        </div>
                    </div>

                    <div class="event-section">
                        <h3>Registration</h3>
                        <div class="event-actions">
                            ${!isRegistered ? `
                                <button class="btn btn-primary" onclick="system.registerForEvent('${eventId}')">
                                    <i class="fas fa-user-plus"></i> Register for Event
                                </button>
                            ` : `
                                <button class="btn btn-success" disabled>
                                    <i class="fas fa-check"></i> Registered
                                </button>
                            `}
                            
                            <button class="btn btn-secondary" onclick="system.generateEventQR('${eventId}')">
                                <i class="fas fa-qrcode"></i> Generate QR Code
                            </button>
                        </div>
                    </div>

                    <div class="event-section">
                        <h3>Feedback & Reviews</h3>
                        <div class="event-feedback">
                            <div class="feedback-reviews">
                                ${this.loadEventFeedback(eventId)}
                            </div>
                            ${this.canLeaveFeedback(eventId) ? `
                                <button class="btn btn-outline" onclick="system.showFeedbackForm('${eventId}')">
                                    <i class="fas fa-star"></i> Leave Feedback
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.navigateToPage('event-details');
    }

    // Event Registration
    registerForEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        if (event.registered >= event.capacity) {
            this.showNotification('Event is fully booked!', 'error');
            return;
        }

        const isRegistered = this.registrations.some(r => 
            r.eventId === eventId && r.userId === this.currentUser.id
        );

        if (isRegistered) {
            this.showNotification('You are already registered for this event!', 'warning');
            return;
        }

        const registration = {
            id: `reg_${Date.now()}`,
            eventId: eventId,
            userId: this.currentUser.id,
            registrationDate: new Date().toISOString(),
            status: 'confirmed'
        };

        this.registrations.push(registration);
        this.setRegistrations(this.registrations);

        event.registered++;
        this.setEvents(this.events);

        this.addActivity('registered', eventId);
        this.showNotification('Successfully registered for the event!', 'success');
        
        // Refresh the event details
        this.viewEventDetails(eventId);
    }

    // Dashboard Page
    loadDashboardPage() {
        if (!this.isLoggedIn()) {
            return;
        }

        // Update user info
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userEmail').textContent = this.currentUser.email;

        // Update stats
        const registeredEvents = this.registrations.filter(r => r.userId === this.currentUser.id);
        const attendedEvents = this.attendance.filter(a => a.userId === this.currentUser.id);
        const certificates = attendedEvents.length; // Simplified - one certificate per attended event
        const feedbackGiven = this.feedback.filter(f => f.userId === this.currentUser.id).length;

        document.getElementById('registeredCount').textContent = registeredEvents.length;
        document.getElementById('attendedCount').textContent = attendedEvents.length;
        document.getElementById('certificatesCount').textContent = certificates;
        document.getElementById('feedbackCount').textContent = feedbackGiven;

        // Load activity
        this.loadActivity();
        
        // Load my events
        this.loadMyEvents();
    }

    loadActivity() {
        const activityList = document.getElementById('activityList');
        if (!activityList) return;

        const activities = this.getUserActivities();
        
        activityList.innerHTML = activities.slice(0, 5).map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas fa-${this.getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                </div>
                <div class="activity-time">
                    ${this.formatTime(activity.timestamp)}
                </div>
            </div>
        `).join('');
    }

    loadMyEvents() {
        const myEvents = document.getElementById('myEvents');
        if (!myEvents) return;

        const registeredEvents = this.registrations
            .filter(r => r.userId === this.currentUser.id)
            .map(r => {
                const event = this.events.find(e => e.id === r.eventId);
                return { ...event, registration: r };
            });

        myEvents.innerHTML = registeredEvents.map(event => `
            <div class="my-event-card">
                <h4>${event.title}</h4>
                <p>
                    <i class="fas fa-calendar-alt"></i> ${this.formatDate(event.date)}<br>
                    <i class="fas fa-clock"></i> ${event.time}<br>
                    <i class="fas fa-map-marker-alt"></i> ${event.location}
                </p>
                <div class="event-actions">
                    <button class="btn btn-sm btn-outline" onclick="system.viewEventDetails('${event.id}')">
                        View Details
                    </button>
                    <button class="btn btn-sm btn-danger btn-outline cancel-btn" onclick="system.cancelRegistration('${event.id}')">
                        Cancel
                    </button>
                    ${this.hasAttendedEvent(event.id) ? `
                        <button class="btn btn-sm btn-primary" onclick="system.generateCertificate('${event.id}')">
                            <i class="fas fa-certificate"></i> Certificate
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    cancelRegistration(eventId) {
        if (!this.isLoggedIn()) return;

        const event = this.events.find(e => e.id === eventId);
        const registrationIndex = this.registrations.findIndex(r => r.eventId === eventId && r.userId === this.currentUser.id);
        if (registrationIndex === -1) {
            this.showNotification('Registration not found.', 'error');
            return;
        }

        this.registrations.splice(registrationIndex, 1);
        this.setRegistrations(this.registrations);

        if (event && event.registered > 0) {
            event.registered--;
            this.setEvents(this.events);
        }

        this.addActivity('cancelled', eventId);
        this.showNotification('Registration cancelled.', 'success');

        this.loadDashboardPage();
        this.loadMyEvents();
        this.viewEventDetails(eventId);
    }

    loadAnnouncementsPage() {
        const announcementsContainer = document.getElementById('announcementsContainer');
        if (!announcementsContainer) return;

        announcementsContainer.innerHTML = this.announcements.map(announcement => `
            <div class="announcement-card ${announcement.unread ? 'unread' : ''}">
                <div class="announcement-header">
                    <h3 class="announcement-title">${announcement.title}</h3>
                    <span class="announcement-date">${this.formatDate(announcement.date)}</span>
                </div>
                <div class="announcement-content">
                    ${announcement.content}
                </div>
                <div class="announcement-actions">
                    ${announcement.unread ? `
                        <button class="btn btn-sm btn-secondary" onclick="system.markAnnouncementRead('${announcement.id}')">
                            <i class="fas fa-check"></i> Mark as Read
                        </button>
                    ` : ''}
                    <span class="priority-badge priority-${announcement.priority}">
                        ${announcement.priority.toUpperCase()}
                    </span>
                </div>
            </div>
        `).join('');
    }

    markAnnouncementRead(announcementId) {
        const announcement = this.announcements.find(a => a.id === announcementId);
        if (announcement) {
            announcement.unread = false;
            this.setAnnouncements(this.announcements);
            this.loadAnnouncementsPage();
        }
    }

    // Admin Page
    loadAdminPage() {
        this.loadAdminStats();
        this.loadManageEvents();
        this.loadRegistrations();
        this.loadAttendance();
        this.loadFeedbackManage();
    }

    loadAdminStats() {
        document.getElementById('totalEvents').textContent = this.events.length;
        document.getElementById('totalRegistrations').textContent = this.registrations.length;
        document.getElementById('totalAttendance').textContent = this.attendance.length;
        document.getElementById('totalFeedback').textContent = this.feedback.length;
    }

    loadManageEvents() {
        const manageEvents = document.getElementById('manageEvents');
        if (!manageEvents) return;

        if (this.events.length === 0) {
            manageEvents.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <h4>No Events Created</h4>
                    <p>Start by creating your first event using the "Create Event" button above.</p>
                </div>
            `;
            return;
        }

        // Count events by status
        const upcomingCount = this.events.filter(e => e.status === 'upcoming').length;
        const ongoingCount = this.events.filter(e => e.status === 'ongoing').length;
        const completedCount = this.events.filter(e => e.status === 'completed' || e.status === 'past').length;
        const cancelledCount = this.events.filter(e => e.status === 'cancelled').length;

        manageEvents.innerHTML = `
            <div class="registration-header">
                <h3><i class="fas fa-calendar-alt"></i> Manage Events</h3>
                <div class="registration-stats">
                    <div class="stat-badge">
                        <i class="fas fa-clock"></i>
                        <span>${upcomingCount} Upcoming</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-play-circle"></i>
                        <span>${ongoingCount} Ongoing</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-check-circle"></i>
                        <span>${completedCount} Completed</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-times-circle"></i>
                        <span>${cancelledCount} Cancelled</span>
                    </div>
                </div>
            </div>
            
            <div class="registration-filters">
                <div class="filter-chip active" onclick="system.filterAdminEvents('all')">
                    <i class="fas fa-list"></i> All Events
                </div>
                <div class="filter-chip" onclick="system.filterAdminEvents('upcoming')">
                    <i class="fas fa-clock"></i> Upcoming
                </div>
                <div class="filter-chip" onclick="system.filterAdminEvents('ongoing')">
                    <i class="fas fa-play-circle"></i> Ongoing
                </div>
                <div class="filter-chip" onclick="system.filterAdminEvents('completed')">
                    <i class="fas fa-check-circle"></i> Completed
                </div>
                <div class="filter-chip" onclick="system.filterAdminEvents('cancelled')">
                    <i class="fas fa-times-circle"></i> Cancelled
                </div>
            </div>
            
            <div class="registrations-grid" id="manageEventsGrid">
                ${this.events.map(event => {
                    const registrationPercentage = (event.registered / event.capacity) * 100;
                    const statusColor = {
                        'upcoming': '#ffc107',
                        'ongoing': '#28a745', 
                        'completed': '#17a2b8',
                        'cancelled': '#dc3545',
                        'past': '#6c757d'
                    };
                    
                    return `
                        <div class="registration-card" data-status="${event.status}">
                            <div class="registration-card-header">
                                <div>
                                    <div class="event-title">${event.title}</div>
                                </div>
                                <div class="registration-status" style="background: ${statusColor[event.status] || '#6c757d'}; color: white;">
                                    <i class="fas fa-${event.status === 'upcoming' ? 'clock' : event.status === 'ongoing' ? 'play' : event.status === 'completed' || event.status === 'past' ? 'check' : 'times'}"></i>
                                    ${event.status}
                                </div>
                            </div>
                            
                            <div class="event-image-section">
                                <div class="admin-event-image">
                                    <img src="${this.getEventImage(event.category, event.title)}" alt="${event.title}" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=&quot;fas fa-${this.getEventIcon(event.category)}&quot;></i>';">
                                </div>
                                <div class="event-category-badge">
                                    <i class="fas fa-${this.getEventIcon(event.category)}"></i>
                                    ${event.category}
                                </div>
                            </div>
                            
                            <div class="event-description">
                                ${event.description.substring(0, 120)}${event.description.length > 120 ? '...' : ''}
                            </div>
                            
                            <div class="event-stats-grid">
                                <div class="stat-item">
                                    <i class="fas fa-users"></i>
                                    <div class="stat-details">
                                        <span class="stat-number">${event.registered}</span>
                                        <span class="stat-label">Registered</span>
                                    </div>
                                </div>
                                <div class="stat-item">
                                    <i class="fas fa-calendar-alt"></i>
                                    <div class="stat-details">
                                        <span class="stat-number">${this.formatDate(event.date).split(' ')[0]}</span>
                                        <span class="stat-label">Date</span>
                                    </div>
                                </div>
                                <div class="stat-item">
                                    <i class="fas fa-map-marker-alt"></i>
                                    <div class="stat-details">
                                        <span class="stat-number">${event.location}</span>
                                        <span class="stat-label">Location</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="registration-progress">
                                <div class="progress-label">
                                    <span>Capacity: ${event.registered}/${event.capacity}</span>
                                    <span>${Math.round(registrationPercentage)}%</span>
                                </div>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${registrationPercentage}%; background: ${registrationPercentage >= 90 ? '#dc3545' : registrationPercentage >= 70 ? '#ffc107' : '#28a745'}"></div>
                                </div>
                            </div>
                            
                            <div class="registration-meta">
                                <div class="registration-date">
                                    <i class="fas fa-user"></i>
                                    ${event.organizer || 'System Admin'}
                                </div>
                                <div class="registration-actions">
                                    <button class="action-btn approve" onclick="system.editEvent('${event.id}')">
                                        <i class="fas fa-edit"></i> Edit
                                    </button>
                                    <button class="action-btn reject" onclick="system.deleteEvent('${event.id}')">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    loadRegistrations() {
        const registrationsList = document.getElementById('registrationsList');
        if (!registrationsList) return;

        if (this.registrations.length === 0) {
            registrationsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-plus"></i>
                    <h4>No Registrations Yet</h4>
                    <p>When users register for events, they will appear here.</p>
                </div>
            `;
            return;
        }

        // Count registrations by status
        const confirmedCount = this.registrations.filter(r => r.status === 'confirmed').length;
        const pendingCount = this.registrations.filter(r => r.status === 'pending').length;
        const cancelledCount = this.registrations.filter(r => r.status === 'cancelled').length;

        registrationsList.innerHTML = `
            <div class="registration-header">
                <h3><i class="fas fa-user-check"></i> Event Registrations</h3>
                <div class="registration-stats">
                    <div class="stat-badge">
                        <i class="fas fa-check-circle"></i>
                        <span>${confirmedCount} Confirmed</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-clock"></i>
                        <span>${pendingCount} Pending</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-times-circle"></i>
                        <span>${cancelledCount} Cancelled</span>
                    </div>
                </div>
            </div>
            
            <div class="registration-filters">
                <div class="filter-chip active" onclick="system.filterRegistrations('all')">
                    <i class="fas fa-list"></i> All Registrations
                </div>
                <div class="filter-chip" onclick="system.filterRegistrations('confirmed')">
                    <i class="fas fa-check"></i> Confirmed
                </div>
                <div class="filter-chip" onclick="system.filterRegistrations('pending')">
                    <i class="fas fa-clock"></i> Pending
                </div>
                <div class="filter-chip" onclick="system.filterRegistrations('cancelled')">
                    <i class="fas fa-times"></i> Cancelled
                </div>
            </div>
            
            <div class="registrations-grid" id="registrationsGrid">
                ${this.registrations.map(reg => {
                    const event = this.events.find(e => e.id === reg.eventId);
                    const userName = this.getUserName(reg.userId);
                    const userInitial = userName.charAt(0).toUpperCase();
                    
                    return `
                        <div class="registration-card" data-status="${reg.status}">
                            <div class="registration-card-header">
                                <div>
                                    <div class="event-title">${event ? event.title : 'Unknown Event'}</div>
                                </div>
                                <div class="registration-status ${reg.status}">
                                    <i class="fas fa-${reg.status === 'confirmed' ? 'check' : reg.status === 'pending' ? 'clock' : 'times'}"></i>
                                    ${reg.status}
                                </div>
                            </div>
                            
                            <div class="user-info">
                                <div class="user-avatar">${userInitial}</div>
                                <div class="user-details">
                                    <div class="user-name">${userName}</div>
                                    <div class="user-id">
                                        <i class="fas fa-id-badge"></i> ${reg.userId}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="registration-meta">
                                <div class="registration-date">
                                    <i class="fas fa-calendar-alt"></i>
                                    ${this.formatDate(reg.registrationDate)}
                                </div>
                                <div class="registration-actions">
                                    ${reg.status === 'pending' ? `
                                        <button class="action-btn approve" onclick="system.approveRegistration('${reg.id}')">
                                            <i class="fas fa-check"></i> Approve
                                        </button>
                                        <button class="action-btn reject" onclick="system.rejectRegistration('${reg.id}')">
                                            <i class="fas fa-times"></i> Reject
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    loadAttendance() {
        const attendanceList = document.getElementById('attendanceList');
        if (!attendanceList) return;

        // Group attendance by event
        const attendanceByEvent = {};
        this.attendance.forEach(att => {
            if (!attendanceByEvent[att.eventId]) {
                attendanceByEvent[att.eventId] = [];
            }
            attendanceByEvent[att.eventId].push(att);
        });

        let html = '';
        
        Object.keys(attendanceByEvent).forEach(eventId => {
            const event = this.events.find(e => e.id === eventId);
            const eventAttendees = attendanceByEvent[eventId];
            
            html += `
                <div class="attendance-event-section">
                    <div class="event-header">
                        <h3><i class="fas fa-calendar-alt"></i> ${event ? event.title : 'Unknown Event'}</h3>
                        <div class="event-stats">
                            <span class="attendee-count"><i class="fas fa-users"></i> ${eventAttendees.length} attendees</span>
                            <span class="event-date"><i class="fas fa-clock"></i> ${event ? this.formatDate(event.date) : 'Unknown'}</span>
                            ${eventAttendees.length > 0 ? `
                                <button class="delete-all-btn" onclick="system.deleteAllAttendance('${eventId}')" title="Delete All Attendance">
                                    <i class="fas fa-trash-alt"></i> Delete All
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    <div class="attendees-grid">
                        ${eventAttendees.map(att => this.createAttendeeCard(att, event)).join('')}
                    </div>
                </div>
            `;
        });

        attendanceList.innerHTML = html || '<div class="no-attendance">No attendance records found</div>';
    }

    createAttendeeCard(attendance, event) {
        const user = this.getUserById(attendance.userId);
        const userName = user ? user.name : attendance.userId;
        const isBulkStudent = attendance.userId.startsWith('student_bulk_');
        const studentNumber = isBulkStudent ? attendance.userId.replace('student_bulk_', '') : '';
        
        return `
            <div class="attendee-card ${attendance.method}">
                <div class="attendee-avatar">
                    ${isBulkStudent ? 
                        `<i class="fas fa-user"></i>` : 
                        `<img src="images/avatar.png" alt="${userName}" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\'fas fa-user\\'></i>';">`
                    }
                </div>
                <div class="attendee-info">
                    <h4 class="attendee-name">${userName}</h4>
                    <p class="attendee-id">
                        ${isBulkStudent ? 
                            `<i class="fas fa-id-badge"></i> Student #${studentNumber}` : 
                            `<i class="fas fa-id-card"></i> ${attendance.userId}`
                        }
                    </p>
                    <p class="checkin-time">
                        <i class="fas fa-clock"></i> ${this.formatTime(attendance.timestamp)}
                    </p>
                    <span class="method-badge ${attendance.method}">
                        ${attendance.method === 'qr' ? '<i class="fas fa-qrcode"></i> QR' : 
                          attendance.method === 'manual' ? '<i class="fas fa-edit"></i> Manual' : 
                          '<i class="fas fa-upload"></i> Import'}
                    </span>
                </div>
                <button class="delete-attendance-btn" onclick="system.deleteAttendance('${attendance.id}')" title="Delete Attendance">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }

    deleteAttendance(attendanceId) {
        if (!confirm('Are you sure you want to delete this attendance record?')) {
            return;
        }
        
        // Remove attendance from array
        this.attendance = this.attendance.filter(a => a.id !== attendanceId);
        this.setAttendance(this.attendance);
        
        // Refresh the attendance list
        this.loadAttendance();
        
        this.showNotification('Attendance record deleted successfully', 'success');
    }

    deleteAllAttendance(eventId) {
        const eventAttendees = this.attendance.filter(a => a.eventId === eventId);
        if (eventAttendees.length === 0) return;
        
        if (!confirm(`Are you sure you want to delete all ${eventAttendees.length} attendance records for this event? This action cannot be undone.`)) {
            return;
        }
        
        // Remove all attendance for this event
        this.attendance = this.attendance.filter(a => a.eventId !== eventId);
        this.setAttendance(this.attendance);
        
        // Refresh the attendance list
        this.loadAttendance();
        
        this.showNotification(`Successfully deleted ${eventAttendees.length} attendance records`, 'success');
    }

    loadFeedbackManage() {
        const feedbackList = document.getElementById('feedbackList');
        if (!feedbackList) return;

        if (this.feedback.length === 0) {
            feedbackList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comment-dots"></i>
                    <h4>No Feedback Yet</h4>
                    <p>When users provide feedback for events, it will appear here.</p>
                </div>
            `;
            return;
        }

        // Calculate average rating
        const avgRating = this.feedback.reduce((sum, fb) => sum + fb.rating, 0) / this.feedback.length;
        const ratingCounts = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
        this.feedback.forEach(fb => ratingCounts[fb.rating]++);

        feedbackList.innerHTML = `
            <div class="feedback-header">
                <h3><i class="fas fa-star"></i> Event Feedback</h3>
                <div class="registration-stats">
                    <div class="stat-badge">
                        <i class="fas fa-star"></i>
                        <span>${avgRating.toFixed(1)} Average</span>
                    </div>
                    <div class="stat-badge">
                        <i class="fas fa-comment"></i>
                        <span>${this.feedback.length} Reviews</span>
                    </div>
                </div>
            </div>
            
            <div class="feedback-filters">
                <div class="filter-chip active" onclick="system.filterFeedback('all')">
                    <i class="fas fa-list"></i> All Feedback
                </div>
                <div class="filter-chip" onclick="system.filterFeedback('5')">
                    <i class="fas fa-star"></i> 5 Stars
                </div>
                <div class="filter-chip" onclick="system.filterFeedback('4')">
                    <i class="fas fa-star"></i> 4 Stars
                </div>
                <div class="filter-chip" onclick="system.filterFeedback('3')">
                    <i class="fas fa-star"></i> 3 Stars
                </div>
                <div class="filter-chip" onclick="system.filterFeedback('2')">
                    <i class="fas fa-star"></i> 2 Stars
                </div>
                <div class="filter-chip" onclick="system.filterFeedback('1')">
                    <i class="fas fa-star"></i> 1 Star
                </div>
            </div>
            
            <div class="feedback-grid" id="feedbackGrid">
                ${this.feedback.map(fb => {
                    const event = this.events.find(e => e.id === fb.eventId);
                    const userName = this.getUserName(fb.userId);
                    const userInitial = userName.charAt(0).toUpperCase();
                    
                    return `
                        <div class="feedback-card" data-rating="${fb.rating}">
                            <div class="feedback-card-header">
                                <div>
                                    <div class="feedback-event-title">${event ? event.title : 'Unknown Event'}</div>
                                    <div class="feedback-rating">
                                        ${[1,2,3,4,5].map(star => `
                                            <i class="fas fa-star star ${star <= fb.rating ? 'filled' : ''}"></i>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="feedback-user-info">
                                <div class="user-avatar">${userInitial}</div>
                                <div class="user-details">
                                    <div class="user-name">${userName}</div>
                                    <div class="user-id">
                                        <i class="fas fa-id-badge"></i> ${fb.userId}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="feedback-content">
                                ${fb.comment}
                            </div>
                            
                            <div class="feedback-meta">
                                <div class="feedback-date">
                                    <i class="fas fa-calendar-alt"></i>
                                    ${this.formatDate(fb.date)}
                                </div>
                                <div class="feedback-actions">
                                    <button class="feedback-action-btn reply" onclick="system.replyToFeedback('${fb.id}')">
                                        <i class="fas fa-reply"></i> Reply
                                    </button>
                                    <button class="feedback-action-btn delete" onclick="system.deleteFeedback('${fb.id}')">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // Calendar Page
    loadCalendarPage() {
        this.renderCalendar();
    }

    renderCalendar() {
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) return;

        const currentDate = new Date();
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        // Update month display
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'];
        document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;

        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Create calendar grid
        let calendarHTML = '';
        
        // Day headers
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            calendarHTML += `<div class="calendar-day-header">${day}</div>`;
        });

        // Empty cells for days before month starts
        for (let i = 0; i < firstDay; i++) {
            calendarHTML += '<div class="calendar-day empty"></div>';
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = this.events.filter(event => event.date === dateStr);
            
            calendarHTML += `
                <div class="calendar-day">
                    <div class="calendar-day-number">${day}</div>
                    ${dayEvents.map(event => `
                        <div class="calendar-event">${event.title.substring(0, 20)}...</div>
                    `).join('')}
                </div>
            `;
        }

        calendarGrid.innerHTML = calendarHTML;
    }

    changeMonth(direction) {
        // This would typically update the calendar month
        // For simplicity, we'll just re-render the current month
        this.renderCalendar();
    }

    // Modal Functions
    showModal(title, content) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('modalOverlay').classList.add('active');
    }

    setDateInputToCurrentAndNextYear(input) {
        if (!input) return;
        const currentYear = new Date().getFullYear();
        const minDate = `${currentYear}-01-01`;
        const maxDate = `2030-12-31`;
        input.min = minDate;
        input.max = maxDate;
        if (input.value && input.value < minDate) {
            input.value = minDate;
        }
    }

    closeModal() {
        document.getElementById('modalOverlay').classList.remove('active');
    }

    // Event Creation Form
    showCreateEventForm() {
        const formContent = `
            <form id="createEventForm">
                <div class="form-group">
                    <label for="eventTitle">Event Title</label>
                    <input type="text" id="eventTitle" required>
                </div>
                
                <div class="form-group">
                    <label for="eventDescription">Description</label>
                    <textarea id="eventDescription" required></textarea>
                </div>
                
                <div class="form-group">
                    <label for="eventDate">Date</label>
                    <input type="date" id="eventDate" required>
                </div>
                
                <div class="form-group">
                    <label for="eventTime">Time</label>
                    <input type="time" id="eventTime" required>
                </div>
                
                <div class="form-group">
                    <label for="eventLocation">Location</label>
                    <input type="text" id="eventLocation" required>
                </div>
                
                <div class="form-group">
                    <label for="eventCategory">Category</label>
                    <select id="eventCategory" required>
                        <option value="">Select Category</option>
                        <option value="Technology">Technology</option>
                        <option value="Cultural">Cultural</option>
                        <option value="Pinoy Event">Pinoy Event</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Sports">Sports</option>
                        <option value="Academic">Academic</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="eventCapacity">Capacity</label>
                    <input type="number" id="eventCapacity" min="1" required>
                </div>
                
                <div class="form-group">
                    <label for="eventOrganizer">Organizer</label>
                    <input type="text" id="eventOrganizer" required>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="system.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Create Event</button>
                </div>
            </form>
        `;

        this.showModal('Create New Event', formContent);

        this.setDateInputToCurrentAndNextYear(document.getElementById('eventDate'));

        // Handle form submission (remove any existing listeners first)
        const form = document.getElementById('createEventForm');
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        newForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createEvent();
        });
    }

    createEvent() {
        const event = {
            id: `event_${Date.now()}`,
            title: document.getElementById('eventTitle').value,
            description: document.getElementById('eventDescription').value,
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            location: document.getElementById('eventLocation').value,
            category: document.getElementById('eventCategory').value,
            capacity: parseInt(document.getElementById('eventCapacity').value),
            registered: 0,
            image: 'default',
            organizer: document.getElementById('eventOrganizer').value,
            status: 'upcoming'
        };

        this.events.push(event);
        this.setEvents(this.events);
        
        this.closeModal();
        this.showNotification('Event created successfully!', 'success');
        this.loadAdminPage();
    }

    // Announcement Creation Form
    showCreateAnnouncementForm() {
        const formContent = `
            <form id="createAnnouncementForm">
                <div class="form-group">
                    <label for="announcementTitle">Title</label>
                    <input type="text" id="announcementTitle" required>
                </div>
                
                <div class="form-group">
                    <label for="announcementContent">Content</label>
                    <textarea id="announcementContent" required></textarea>
                </div>
                
                <div class="form-group">
                    <label for="announcementPriority">Priority</label>
                    <select id="announcementPriority" required>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="system.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Create Announcement</button>
                </div>
            </form>
        `;

        this.showModal('Create New Announcement', formContent);

        // Handle form submission (remove any existing listeners first)
        const form = document.getElementById('createAnnouncementForm');
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        newForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createAnnouncement();
        });
    }

    createAnnouncement() {
        const announcement = {
            id: `ann_${Date.now()}`,
            title: document.getElementById('announcementTitle').value,
            content: document.getElementById('announcementContent').value,
            date: new Date().toISOString().split('T')[0],
            priority: document.getElementById('announcementPriority').value,
            unread: true
        };

        this.announcements.unshift(announcement);
        this.setAnnouncements(this.announcements);
        
        this.closeModal();
        this.showNotification('Announcement created successfully!', 'success');
        this.loadAdminPage();
    }

    // QR Code Functions
    generateEventQR(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const qrData = JSON.stringify({
            eventId: eventId,
            userId: this.currentUser.id,
            timestamp: Date.now()
        });

        const qrContent = `
            <div class="qr-container">
                <h3>Your Event Check-in QR Code</h3>
                <p><strong>Event:</strong> ${event.title}</p>
                <p><strong>Date:</strong> ${this.formatDate(event.date)}</p>
                <p><strong>Student:</strong> ${this.currentUser.name}</p>
                <div id="qrcode"></div>
                <p class="qr-instructions"><strong>Instructions:</strong> Show this QR code at the event entrance for check-in. The event administrator will scan it to mark your attendance.</p>
                <div class="qr-actions">
                    <button class="btn btn-primary" onclick="system.downloadQR('${eventId}')">
                        <i class="fas fa-download"></i> Download QR
                    </button>
                    <button class="btn btn-secondary" onclick="system.closeModal()">
                        <i class="fas fa-times"></i> Close
                    </button>
                </div>
            </div>
        `;

        this.showModal('Event QR Code', qrContent);

        // Generate QR code
        setTimeout(() => {
            new QRCode(document.getElementById('qrcode'), {
                text: qrData,
                width: 200,
                height: 200,
                colorDark: '#0E0000',
                colorLight: '#F8D794',
                correctLevel: QRCode.CorrectLevel.H
            });
        }, 100);
    }

    downloadQR(eventId) {
        // This would typically download the QR code image
        this.showNotification('QR code downloaded!', 'success');
    }

    // QR Scanner (Simplified)
    startQRScanner() {
        const scannerContent = `
            <div class="scanner-interface">
                <h3>QR Code Scanner</h3>
                <div class="scanner-view">
                    <video id="scannerVideo" style="width: 100%; height: 300px; background: #000;"></video>
                </div>
                <div class="scanner-controls">
                    <button class="btn btn-primary" onclick="system.simulateQRScan()">
                        <i class="fas fa-camera"></i> Simulate Scan
                    </button>
                    <button class="btn btn-success" onclick="system.showBulkAttendance()">
                        <i class="fas fa-users"></i> Bulk Attendance
                    </button>
                    <button class="btn btn-secondary" onclick="system.closeModal()">
                        <i class="fas fa-times"></i> Close
                    </button>
                </div>
                <div id="scanResult"></div>
            </div>
        `;

        this.showModal('QR Scanner', scannerContent);
    }

    showBulkAttendance() {
        const bulkContent = `
            <div class="bulk-attendance">
                <h3>Bulk Attendance Marking</h3>
                <p>Mark attendance for multiple students at once for large events.</p>
                
                <div class="form-group">
                    <label for="bulkEvent">Select Event:</label>
                    <select id="bulkEvent" class="form-control">
                        ${this.events.filter(e => e.status === 'upcoming').map(event => 
                            `<option value="${event.id}">${event.title} - ${this.formatDate(event.date)}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="bulkCount">Number of Students:</label>
                    <input type="number" id="bulkCount" class="form-control" min="1" max="500" value="50" placeholder="Enter number of students">
                </div>
                
                <div class="form-group">
                    <label for="bulkMethod">Attendance Method:</label>
                    <select id="bulkMethod" class="form-control">
                        <option value="qr">QR Code Scan</option>
                        <option value="manual">Manual Check-in</option>
                        <option value="import">Import List</option>
                    </select>
                </div>
                
                <div class="bulk-actions">
                    <button class="btn btn-primary" onclick="system.markBulkAttendance()">
                        <i class="fas fa-users"></i> Mark Attendance for All
                    </button>
                    <button class="btn btn-secondary" onclick="system.closeModal()">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
                
                <div id="bulkResult"></div>
            </div>
        `;
        
        this.showModal('Bulk Attendance', bulkContent);
    }

    markBulkAttendance() {
        const eventId = document.getElementById('bulkEvent').value;
        const studentCount = parseInt(document.getElementById('bulkCount').value);
        const method = document.getElementById('bulkMethod').value;
        const bulkResult = document.getElementById('bulkResult');
        
        if (!eventId || !studentCount || studentCount < 1) {
            this.showNotification('Please fill in all fields correctly', 'error');
            return;
        }
        
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;
        
        // Generate attendance for multiple students
        const newAttendance = [];
        let markedCount = 0;
        let skippedCount = 0;
        
        for (let i = 1; i <= studentCount; i++) {
            const userId = `student_bulk_${String(i).padStart(3, '0')}`;
            const userName = `Student ${i}`;
            
            // Check if attendance already exists
            const existingAttendance = this.attendance.find(a => 
                a.eventId === eventId && a.userId === userId
            );
            
            if (!existingAttendance) {
                const attendance = {
                    id: `att_${Date.now()}_${i}`,
                    eventId: eventId,
                    userId: userId,
                    timestamp: new Date().toISOString(),
                    method: method
                };
                
                this.attendance.push(attendance);
                newAttendance.push(attendance);
                markedCount++;
            } else {
                skippedCount++;
            }
        }
        
        this.setAttendance(this.attendance);
        
        // Show results
        bulkResult.innerHTML = `
            <div class="bulk-result-success">
                <i class="fas fa-check-circle"></i>
                <h4>Bulk Attendance Completed!</h4>
                <p><strong>Event:</strong> ${event.title}</p>
                <p><strong>Successfully Marked:</strong> ${markedCount} students</p>
                <p><strong>Skipped (Already Marked):</strong> ${skippedCount} students</p>
                <p><strong>Method:</strong> ${method}</p>
            </div>
        `;
        
        this.showNotification(`Successfully marked attendance for ${markedCount} students!`, 'success');
        this.loadAdminPage();
    }

    simulateQRScan() {
        // Simulate scanning different students' QR codes randomly
        const scanResult = document.getElementById('scanResult');
        
        // Sample students and events for realistic simulation
        const sampleStudents = [
            { id: 'student_001', name: 'Alyana Awalie' },
            { id: 'student_002', name: 'Ryza Smith' },
            { id: 'student_003', name: 'Julie Johnson' },
            { id: 'student_004', name: 'Ana Williams' },
            { id: 'student_005', name: 'Angel Brown' }
        ];
        
        // Get upcoming events for realistic scanning
        const availableEvents = this.events.filter(e => e.status === 'upcoming');
        
        // Randomly select a student and event
        const randomStudent = sampleStudents[Math.floor(Math.random() * sampleStudents.length)];
        const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];
        
        const simulatedQRData = {
            eventId: randomEvent.id,
            userId: randomStudent.id,
            timestamp: new Date().toISOString(),
            type: 'attendance'
        };
        
        const event = this.events.find(e => e.id === simulatedQRData.eventId);
        const user = this.getUserById(simulatedQRData.userId);
        
        scanResult.innerHTML = `
            <div class="scan-success">
                <i class="fas fa-check-circle"></i>
                <h4>QR Code Scanned!</h4>
                <p>Student: ${user ? user.name : 'Unknown User'}</p>
                <p>Event: ${event ? event.title : 'Unknown Event'}</p>
                <p>Date: ${event ? this.formatDate(event.date) : 'Unknown'}</p>
                <p>Status: Valid Registration</p>
                <button class="btn btn-primary" onclick="system.markAttendanceFromQR('${simulatedQRData.eventId}', '${simulatedQRData.userId}')">
                    <i class="fas fa-check"></i> Mark Attendance
                </button>
            </div>
        `;
    }

    markAttendanceFromQR(eventId, userId) {
        // Check if attendance already exists
        const existingAttendance = this.attendance.find(a => 
            a.eventId === eventId && a.userId === userId
        );
        
        if (existingAttendance) {
            this.showNotification('Attendance already marked for this event!', 'warning');
            return;
        }
        
        const attendance = {
            id: `att_${Date.now()}`,
            eventId: eventId,
            userId: userId,
            timestamp: new Date().toISOString(),
            method: 'qr'
        };

        this.attendance.push(attendance);
        this.setAttendance(this.attendance);
        
        // Add activity for the user whose attendance was marked
        this.addActivityForUser(userId, 'attended', eventId);
        
        this.showNotification('Attendance marked successfully!', 'success');
        this.closeModal();
        this.loadAdminPage();
        
        // If the current user is the one whose attendance was marked, update their dashboard
        if (this.currentUser && this.currentUser.id === userId) {
            this.loadDashboardPage();
        }
    }

    markAttendance() {
        const attendance = {
            id: `att_${Date.now()}`,
            eventId: 'event_001',
            userId: 'student_001',
            timestamp: new Date().toISOString(),
            method: 'qr'
        };

        this.attendance.push(attendance);
        this.setAttendance(this.attendance);
        
        // Add activity for the user whose attendance was marked
        this.addActivityForUser('student_001', 'attended', 'event_001');
        
        this.showNotification('Attendance marked successfully!', 'success');
        this.closeModal();
        this.loadAdminPage();
        
        // If the current user is the one whose attendance was marked, update their dashboard
        if (this.currentUser && this.currentUser.id === 'student_001') {
            this.loadDashboardPage();
        }
    }

    // Feedback Functions
    showFeedbackForm(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const formContent = `
            <form id="feedbackForm">
                <h3>Feedback for: ${event.title}</h3>
                
                <div class="form-group">
                    <label>Rating</label>
                    <div class="rating-input">
                        ${[1,2,3,4,5].map(star => `
                            <input type="radio" id="star${star}" name="rating" value="${star}" required>
                            <label for="star${star}" class="star-label" onclick="system.updateStars(${star})">
                                <i class="far fa-star"></i>
                            </label>
                        `).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="feedbackComment">Your Feedback</label>
                    <textarea id="feedbackComment" rows="4" required></textarea>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="system.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Submit Feedback</button>
                </div>
            </form>
        `;

        this.showModal('Event Feedback', formContent);

        // Handle form submission (remove any existing listeners first)
        const form = document.getElementById('feedbackForm');
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        newForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitFeedback(eventId);
        });
    }

    updateStars(rating) {
        // Set the radio button value
        document.getElementById(`star${rating}`).checked = true;
        
        // Update star colors
        const stars = document.querySelectorAll('.star-label i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.remove('far');
                star.classList.add('fas');
            } else {
                star.classList.remove('fas');
                star.classList.add('far');
            }
        });
    }

    submitFeedback(eventId) {
        const feedback = {
            id: `fb_${Date.now()}`,
            eventId: eventId,
            userId: this.currentUser.id,
            rating: parseInt(document.querySelector('input[name="rating"]:checked').value),
            comment: document.getElementById('feedbackComment').value,
            date: new Date().toISOString().split('T')[0]
        };

        this.feedback.push(feedback);
        this.setFeedback(this.feedback);
        
        this.addActivity('feedback', eventId);
        this.closeModal();
        this.showNotification('Feedback submitted successfully!', 'success');
    }

    // Certificate Generation
    generateCertificate(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Certificate content
        doc.setFontSize(24);
        doc.text('Certificate of Participation', 105, 50, { align: 'center' });

        doc.setFontSize(12);
        doc.text('This is to certify that', 105, 80, { align: 'center' });

        doc.setFontSize(18);
        doc.text(this.currentUser.name, 105, 100, { align: 'center' });

        doc.setFontSize(12);
        doc.text('has successfully participated in', 105, 120, { align: 'center' });

        doc.setFontSize(16);
        doc.text(event.title, 105, 140, { align: 'center' });

        doc.setFontSize(12);
        doc.text(`held on ${this.formatDate(event.date)}`, 105, 160, { align: 'center' });

        doc.text(`at ${event.location}`, 105, 180, { align: 'center' });

        // Save the PDF
        doc.save(`certificate_${eventId}_${this.currentUser.id}.pdf`);
        
        this.showNotification('Certificate generated successfully!', 'success');
    }

    // Utility Functions
    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    formatTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = now - time;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
        return this.formatDate(timestamp);
    }

    getEventIcon(category) {
        const icons = {
            'Technology': 'laptop-code',
            'Cultural': 'music',
            'Pinoy Event': 'landmark',
            'Workshop': 'chalkboard-teacher',
            'Sports': 'running',
            'Academic': 'graduation-cap'
        };
        return icons[category] || 'calendar';
    }

    getEventImage(category, title) {
        // Map specific events to their corresponding images
        if (title.includes('Cultural Festival')) {
            return 'images/CultureDance.jpg';
        }
        if (title.includes('Public Speaking')) {
            return 'images/PubSpeak.jpg';
        }
        if (title.includes('Sports Tournament')) {
            return 'images/Palaro.jpg';
        }
        
        // Map categories to default images
        const categoryImages = {
            'Cultural': 'images/CultureDance.jpg',
            'Workshop': 'images/PubSpeak.jpg',
            'Sports': 'images/Palaro.jpg',
            'Technology': 'images/techy.jpg',
            'Pinoy Event': 'images/larongpinoy.jpg',
            'Academic': 'images/Sciencefair.jpg'
        };
        
        return categoryImages[category] || 'images/icon.png';
    }

    getActivityIcon(type) {
        const icons = {
            'registered': 'user-plus',
            'attended': 'check-circle',
            'feedback': 'star',
            'certificate': 'award'
        };
        return icons[type] || 'circle';
    }

    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    getUserName(userId) {
        // Extract user name from ID or use a default
        if (userId.includes('student')) {
            const studentNum = userId.replace('student', '').trim();
            return `Student ${studentNum}`;
        } else if (userId.includes('admin')) {
            return 'Administrator';
        } else {
            return userId; // Return as-is if no pattern matches
        }
    }

    filterRegistrations(status) {
        const cards = document.querySelectorAll('.registration-card');
        const chips = document.querySelectorAll('.registration-filters .filter-chip');
        
        // Update active chip
        chips.forEach(chip => {
            chip.classList.remove('active');
            if (chip.textContent.toLowerCase().includes(status) || 
                (status === 'all' && chip.textContent.includes('All'))) {
                chip.classList.add('active');
            }
        });
        
        // Filter cards
        cards.forEach(card => {
            if (status === 'all' || card.dataset.status === status) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    filterFeedback(rating) {
        const cards = document.querySelectorAll('.feedback-card');
        const chips = document.querySelectorAll('.feedback-filters .filter-chip');
        
        // Update active chip
        chips.forEach(chip => {
            chip.classList.remove('active');
            if (rating === 'all' && chip.textContent.includes('All')) {
                chip.classList.add('active');
            } else if (rating !== 'all' && chip.textContent.includes(`${rating}`)) {
                chip.classList.add('active');
            }
        });
        
        // Filter cards
        cards.forEach(card => {
            if (rating === 'all' || card.dataset.rating === rating) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    approveRegistration(registrationId) {
        const registration = this.registrations.find(r => r.id === registrationId);
        if (registration) {
            registration.status = 'confirmed';
            this.setRegistrations(this.registrations);
            this.loadRegistrations();
            this.showNotification('Registration approved successfully!', 'success');
        }
    }

    rejectRegistration(registrationId) {
        const registration = this.registrations.find(r => r.id === registrationId);
        if (registration) {
            registration.status = 'cancelled';
            this.setRegistrations(this.registrations);
            this.loadRegistrations();
            this.showNotification('Registration rejected', 'warning');
        }
    }

    replyToFeedback(feedbackId) {
        const feedback = this.feedback.find(f => f.id === feedbackId);
        if (feedback) {
            // For now, just show a notification. In a real app, this would open a reply modal
            this.showNotification('Reply feature coming soon!', 'info');
        }
    }

    deleteFeedback(feedbackId) {
        if (confirm('Are you sure you want to delete this feedback?')) {
            this.feedback = this.feedback.filter(f => f.id !== feedbackId);
            this.setFeedback(this.feedback);
            this.loadFeedbackManage();
            this.showNotification('Feedback deleted successfully', 'success');
        }
    }

    filterAdminEvents(status) {
        const cards = document.querySelectorAll('#manageEventsGrid .registration-card');
        const chips = document.querySelectorAll('.registration-filters .filter-chip');
        
        // Update active chip
        chips.forEach(chip => {
            chip.classList.remove('active');
            if (status === 'all' && chip.textContent.includes('All')) {
                chip.classList.add('active');
            } else if (status !== 'all' && chip.textContent.toLowerCase().includes(status)) {
                chip.classList.add('active');
            }
        });
        
        // Filter cards
        cards.forEach(card => {
            if (status === 'all' || card.dataset.status === status) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    hasAttendedEvent(eventId) {
        return this.attendance.some(a => 
            a.eventId === eventId && a.userId === this.currentUser.id
        );
    }

    canLeaveFeedback(eventId) {
        const event = this.events.find(e => e.id === eventId);
        const hasAttended = this.hasAttendedEvent(eventId);
        const isCompleted = event && (event.status === 'completed' || event.status === 'past');
        
        // Allow feedback if user attended OR event is completed/past
        return hasAttended || isCompleted;
    }

    getUserActivities(userId = null) {
        const targetUserId = userId || this.currentUser.id;
        const activities = [];
        
        // Add registration activities
        this.registrations
            .filter(r => r.userId === targetUserId)
            .forEach(r => {
                const event = this.events.find(e => e.id === r.eventId);
                activities.push({
                    type: 'registered',
                    title: 'Event Registration',
                    description: `Registered for ${event ? event.title : 'Unknown Event'}`,
                    timestamp: r.registrationDate
                });
            });

        // Add attendance activities
        this.attendance
            .filter(a => a.userId === targetUserId)
            .forEach(a => {
                const event = this.events.find(e => e.id === a.eventId);
                activities.push({
                    type: 'attended',
                    title: 'Event Attended',
                    description: `Attended ${event ? event.title : 'Unknown Event'}`,
                    timestamp: a.timestamp
                });
            });

        // Add feedback activities
        this.feedback
            .filter(f => f.userId === targetUserId)
            .forEach(f => {
                const event = this.events.find(e => e.id === f.eventId);
                activities.push({
                    type: 'feedback',
                    title: 'Feedback Submitted',
                    description: `Left feedback for ${event ? event.title : 'Unknown Event'}`,
                    timestamp: f.date
                });
            });

        return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    setUserActivities(userId, activities) {
        // Activities are calculated dynamically, so we don't need to store them
        // This function exists for compatibility but doesn't need to do anything
        return;
    }

    getUserById(userId) {
        // For demo purposes, create a user object based on userId
        if (userId === 'admin_001') {
            return {
                id: 'admin_001',
                name: 'Admin User',
                email: 'admin@campus.edu',
                role: 'admin'
            };
        } else if (userId === 'student_001') {
            return {
                id: 'student_001',
                name: 'John Student',
                email: 'student@campus.edu',
                role: 'student'
            };
        } else if (userId === 'student_002') {
            return {
                id: 'student_002',
                name: 'Jane Smith',
                email: 'jane.smith@campus.edu',
                role: 'student'
            };
        } else if (userId === 'student_003') {
            return {
                id: 'student_003',
                name: 'Mike Johnson',
                email: 'mike.johnson@campus.edu',
                role: 'student'
            };
        } else if (userId === 'student_004') {
            return {
                id: 'student_004',
                name: 'Sarah Williams',
                email: 'sarah.williams@campus.edu',
                role: 'student'
            };
        } else if (userId === 'student_005') {
            return {
                id: 'student_005',
                name: 'David Brown',
                email: 'david.brown@campus.edu',
                role: 'student'
            };
        }
        
        // Try to extract name from userId if it's a known pattern
        if (userId.startsWith('student_')) {
            return {
                id: userId,
                name: 'Student',
                email: 'student@campus.edu',
                role: 'student'
            };
        }
        
        return null;
    }

    addActivity(type, eventId) {
        const event = this.events.find(e => e.id === eventId);
        const activity = {
            type: type,
            title: this.getActivityTitle(type),
            description: this.getActivityDescription(type, event),
            timestamp: new Date().toISOString()
        };

        // Activities are calculated dynamically, so we don't need to store them
        this.showNotification(activity.description, 'success');
    }

    addActivityForUser(userId, type, eventId) {
        const event = this.events.find(e => e.id === eventId);
        const user = this.getUserById(userId);
        const activity = {
            type: type,
            title: this.getActivityTitle(type),
            description: this.getActivityDescription(type, event),
            timestamp: new Date().toISOString(),
            userId: userId
        };

        // Store activity for the specific user
        const activities = this.getUserActivities(userId);
        activities.push(activity);
        this.setUserActivities(userId, activities);
        
        // Show notification
        if (user) {
            this.showNotification(`${user.name}: ${activity.description}`, 'success');
        }
    }

    getActivityTitle(type) {
        const titles = {
            'registered': 'Event Registration',
            'attended': 'Event Attended',
            'feedback': 'Feedback Submitted',
            'certificate': 'Certificate Generated'
        };
        return titles[type] || 'Activity';
    }

    getActivityDescription(type, event) {
        const descriptions = {
            'registered': `Registered for ${event ? event.title : 'Unknown Event'}`,
            'attended': `Attended ${event ? event.title : 'Unknown Event'}`,
            'feedback': `Left feedback for ${event ? event.title : 'Unknown Event'}`,
            'certificate': `Generated certificate for ${event ? event.title : 'Unknown Event'}`
        };
        return descriptions[type] || 'Activity completed';
    }

    loadEventFeedback(eventId) {
        const eventFeedback = this.feedback.filter(f => f.eventId === eventId);
        
        if (eventFeedback.length === 0) {
            return '<div class="no-feedback">No feedback yet. Be the first to share your experience!</div>';
        }

        return eventFeedback.map(fb => `
            <div class="feedback-review">
                <div class="review-header">
                    <div class="review-rating">${this.generateStars(fb.rating)}</div>
                    <span class="review-date">${this.formatDate(fb.date)}</span>
                </div>
                <p class="review-comment">${fb.comment}</p>
            </div>
        `).join('');
    }

    switchAdminTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const targetTab = document.getElementById(tabName);
        if (targetTab) {
            targetTab.classList.add('active');
        }
    }

    filterEvents() {
        const searchTerm = document.getElementById('eventSearch').value.toLowerCase();
        const filterValue = document.getElementById('eventFilter').value;

        let filteredEvents = this.events;

        // Apply search filter
        if (searchTerm) {
            filteredEvents = filteredEvents.filter(event =>
                event.title.toLowerCase().includes(searchTerm) ||
                event.description.toLowerCase().includes(searchTerm) ||
                event.category.toLowerCase().includes(searchTerm)
            );
        }

        // Apply status filter
        if (filterValue === 'upcoming') {
            filteredEvents = filteredEvents.filter(event => event.status === 'upcoming');
        } else if (filterValue === 'past') {
            filteredEvents = filteredEvents.filter(event => event.status === 'past');
        } else if (filterValue === 'registered') {
            const registeredEventIds = this.registrations
                .filter(r => r.userId === this.currentUser.id)
                .map(r => r.eventId);
            filteredEvents = filteredEvents.filter(event => registeredEventIds.includes(event.id));
        }

        // Update display
        const eventsGrid = document.getElementById('eventsGrid');
        if (eventsGrid) {
            eventsGrid.innerHTML = filteredEvents.map(event => `
                <div class="event-card" onclick="system.viewEventDetails('${event.id}')">
                    <div class="event-card-image">
                        <img src="${this.getEventImage(event.category, event.title)}" alt="${event.title}" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\'fas fa-${this.getEventIcon(event.category)}\\'></i>';">
                        <div class="event-badge">${event.status}</div>
                    </div>
                    <div class="event-card-content">
                        <h3 class="event-card-title">${event.title}</h3>
                        <p class="event-card-date">
                            <i class="fas fa-calendar-alt"></i> ${this.formatDate(event.date)}
                            <i class="fas fa-clock"></i> ${event.time}
                        </p>
                        <p class="event-card-description">${event.description}</p>
                        <div class="event-card-actions">
                            <span class="event-category">${event.category}</span>
                            <div class="event-stats">
                                <span><i class="fas fa-users"></i> ${event.registered}/${event.capacity}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    showNotification(message, type = 'info') {
        const notificationContainer = document.getElementById('notificationContainer');
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        notificationContainer.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Update UI
    updateUI() {
        // Update any dynamic UI elements
        this.loadPageData(this.currentPage);
    }

    // Edit Event (placeholder)
    editEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        this.showEditEventModal(event);
    }

    showEditEventModal(event) {
        const formContent = `
            <form id="editEventForm">
                <div class="form-group">
                    <label for="editEventTitle">Event Title</label>
                    <input type="text" id="editEventTitle" name="title" required value="${event.title}">
                </div>
                
                <div class="form-group">
                    <label for="editEventDescription">Description</label>
                    <textarea id="editEventDescription" name="description" rows="4" required>${event.description}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="editEventImage">Event Image</label>
                    <div class="image-upload-section">
                        <div class="current-image-preview">
                            <img id="currentImagePreview" src="${this.getEventImage(event.category, event.title)}" alt="Current event image" onerror="this.style.display='none';">
                            <div class="image-placeholder" id="imagePlaceholder">
                                <i class="fas fa-image"></i>
                                <span>No image selected</span>
                            </div>
                        </div>
                        <div class="image-selection">
                            <div class="upload-option">
                                <label for="imageFileUpload" class="btn btn-secondary">
                                    <i class="fas fa-upload"></i> Upload Image
                                </label>
                                <input type="file" id="imageFileUpload" accept="image/*" onchange="system.handleImageUpload(event)" style="display: none;">
                            </div>
                            <div class="or-separator">or</div>
                            <select id="editEventImage" name="image" onchange="system.handleImageSelection(this.value)">
                                <option value="">Select Existing Image</option>
                                <option value="images/CultureDance.jpg" ${event.image === 'images/CultureDance.jpg' ? 'selected' : ''}>Cultural Dance</option>
                                <option value="images/PubSpeak.jpg" ${event.image === 'images/PubSpeak.jpg' ? 'selected' : ''}>Public Speaking</option>
                                <option value="images/Palaro.jpg" ${event.image === 'images/Palaro.jpg' ? 'selected' : ''}>Sports (Palaro)</option>
                                <option value="images/larongpinoy.jpg" ${event.image === 'images/larongpinoy.jpg' ? 'selected' : ''}>Larong Pinoy</option>
                                <option value="images/zppsu.jpg" ${event.image === 'images/zppsu.jpg' ? 'selected' : ''}>ZPPSU</option>
                                <option value="images/icon.png" ${event.image === 'images/icon.png' ? 'selected' : ''}>Default Icon</option>
                            </select>
                            <input type="hidden" id="uploadedImageData" name="uploadedImage">
                        </div>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="editEventDate">Date</label>
                        <input type="date" id="editEventDate" name="date" required value="${event.date}">
                    </div>
                    
                    <div class="form-group">
                        <label for="editEventTime">Time</label>
                        <input type="time" id="editEventTime" name="time" required value="${event.time}">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="editEventLocation">Location</label>
                    <input type="text" id="editEventLocation" name="location" required value="${event.location}">
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="editEventCategory">Category</label>
                        <select id="editEventCategory" name="category" required onchange="system.updateCategoryImage(this.value)">
                            <option value="Technology" ${event.category === 'Technology' ? 'selected' : ''}>Technology</option>
                            <option value="Cultural" ${event.category === 'Cultural' ? 'selected' : ''}>Cultural</option>
                            <option value="Pinoy Event" ${event.category === 'Pinoy Event' ? 'selected' : ''}>Pinoy Event</option>
                            <option value="Workshop" ${event.category === 'Workshop' ? 'selected' : ''}>Workshop</option>
                            <option value="Sports" ${event.category === 'Sports' ? 'selected' : ''}>Sports</option>
                            <option value="Academic" ${event.category === 'Academic' ? 'selected' : ''}>Academic</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="editEventCapacity">Capacity</label>
                        <input type="number" id="editEventCapacity" name="capacity" min="1" required value="${event.capacity}">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="editEventOrganizer">Organizer</label>
                    <input type="text" id="editEventOrganizer" name="organizer" required value="${event.organizer}">
                </div>
                
                <div class="form-group">
                    <label for="editEventStatus">Status</label>
                    <select id="editEventStatus" name="status" required>
                        <option value="upcoming" ${event.status === 'upcoming' ? 'selected' : ''}>Upcoming</option>
                        <option value="ongoing" ${event.status === 'ongoing' ? 'selected' : ''}>Ongoing</option>
                        <option value="completed" ${event.status === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="cancelled" ${event.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </div>
                
                <input type="hidden" id="editEventId" name="eventId" value="${event.id}">
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="system.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Save Changes
                    </button>
                </div>
            </form>
        `;

        this.showModal('Edit Event', formContent);

        this.setDateInputToCurrentAndNextYear(document.getElementById('editEventDate'));

        // Initialize image preview
        this.updateImagePreview(document.getElementById('editEventImage').value);

        // Add form submit listener (remove any existing listeners first)
        const form = document.getElementById('editEventForm');
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        newForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEventChanges();
        });
    }

    updateImagePreview(imagePath) {
        const preview = document.getElementById('currentImagePreview');
        const placeholder = document.getElementById('imagePlaceholder');
        
        if (imagePath) {
            preview.src = imagePath;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        } else {
            preview.style.display = 'none';
            placeholder.style.display = 'flex';
        }
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Check file size (limit to 5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('Image size must be less than 5MB', 'error');
            event.target.value = '';
            return;
        }

        // Check file type
        if (!file.type.startsWith('image/')) {
            this.showNotification('Please select a valid image file', 'error');
            event.target.value = '';
            return;
        }

        // Read file and convert to base64
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            const uploadedImageData = document.getElementById('uploadedImageData');
            uploadedImageData.value = imageData;
            
            // Update preview immediately
            this.updateImagePreview(imageData);
            
            // Clear dropdown selection to avoid confusion
            document.getElementById('editEventImage').value = '';
            
            // Show success message
            this.showNotification('Image uploaded successfully!', 'success');
        };
        reader.readAsDataURL(file);
    }

    handleImageSelection(imagePath) {
        // Clear uploaded image when selecting from dropdown
        const uploadedImageData = document.getElementById('uploadedImageData');
        uploadedImageData.value = '';
        
        // Update preview
        this.updateImagePreview(imagePath);
        
        // Clear file input
        document.getElementById('imageFileUpload').value = '';
    }

    updateCategoryImage(category) {
        const imageSelect = document.getElementById('editEventImage');
        const defaultImages = {
            'Cultural': 'images/CultureDance.jpg',
            'Workshop': 'images/PubSpeak.jpg',
            'Sports': 'images/Palaro.jpg',
            'Technology': 'images/icon.png',
            'Pinoy Event': 'images/icon.png',
            'Academic': 'images/icon.png'
        };
        
        // If no image is selected, suggest default for category
        if (!imageSelect.value) {
            imageSelect.value = defaultImages[category] || 'images/icon.png';
            this.updateImagePreview(imageSelect.value);
        }
    }

    saveEventChanges() {
        const form = document.getElementById('editEventForm');
        const formData = new FormData(form);
        const eventId = formData.get('eventId');
        
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return;

        // Handle image - prioritize uploaded image over selected existing image
        const uploadedImage = formData.get('uploadedImage');
        const selectedImage = formData.get('image');
        const currentImage = this.events[eventIndex].image;
        
        let finalImage = uploadedImage || selectedImage || currentImage;
        
        // Debug logging
        console.log('Image sources:');
        console.log('Uploaded:', uploadedImage ? 'Yes' : 'No');
        console.log('Selected:', selectedImage || 'None');
        console.log('Current:', currentImage);
        console.log('Final:', finalImage.substring(0, 50) + '...');

        // Update event with form data
        this.events[eventIndex] = {
            ...this.events[eventIndex],
            title: formData.get('title'),
            description: formData.get('description'),
            image: finalImage,
            date: formData.get('date'),
            time: formData.get('time'),
            location: formData.get('location'),
            category: formData.get('category'),
            capacity: parseInt(formData.get('capacity')),
            organizer: formData.get('organizer'),
            status: formData.get('status')
        };

        // Save to localStorage
        this.setEvents(this.events);
        
        // Close modal and refresh all displays
        this.closeModal();
        this.loadManageEvents();
        this.loadEventsPage();
        this.loadHomePage();
        this.showNotification('Event updated successfully!', 'success');
    }

    
    // Delete Event (placeholder)
    deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            this.events = this.events.filter(e => e.id !== eventId);
            this.setEvents(this.events);
            this.showNotification('Event deleted successfully!', 'success');
            this.loadAdminPage();
        }
    }
}

// Initialize the system
let system;
document.addEventListener('DOMContentLoaded', () => {
    system = new CampusEventSystem();
});

// Global functions for onclick handlers
function navigateToPage(page) {
    system.navigateToPage(page);
}

function showCreateEventForm() {
    system.showCreateEventForm();
}

function showCreateAnnouncementForm() {
    system.showCreateAnnouncementForm();
}

function loginWithDemo(role) {
    system.loginWithDemo(role);
}

function startQRScanner() {
    system.startQRScanner();
}
