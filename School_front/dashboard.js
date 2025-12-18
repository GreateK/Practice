const API_BASE_URL = 'http://localhost:8000';
let currentUser = null;

// Уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type === 'error' ? 'error' : ''}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Проверка авторизации
async function checkAuth() {
    try {
        console.log('Проверка авторизации...');
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            credentials: 'include'
        });
        
        console.log('Статус проверки авторизации:', response.status);
        
        if (!response.ok) {
            console.log('Не авторизован, редирект на вход');
            window.location.href = 'index.html';
            return null;
        }
        
        const user = await response.json();
        console.log('Пользователь авторизован:', user);
        return user;
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
        window.location.href = 'index.html';
        return null;
    }
}

// Обновление профиля
function updateUserProfile(user) {
    // Безопасно обновляем элементы, если они существуют
    const elements = {
        'user-name': user.full_name,
        'user-fullname': user.full_name,
        'user-email': user.email,
        'user-id': `#${user.id}`,
        'user-status': 'Активен'
    };
    
    for (const [id, value] of Object.entries(elements)) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    const roleText = user.role === 'admin' ? 'Администратор' : 
                    user.role === 'teacher' ? 'Учитель' : 'Ученик';
    
    // Обновляем бейджи ролей
    const roleElements = ['user-role', 'profile-role'];
    roleElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = roleText;
        }
    });
    
    document.title = `${user.full_name} - Школьная система`;
    
    // Загружаем панель управления в зависимости от роли
    loadPanelContent(user.role);
}

// Загрузка панели управления
function loadPanelContent(role) {
    const panel = document.getElementById('panel-content');
    if (!panel) return;
    
    if (role === 'admin') {
        panel.innerHTML = getAdminPanel();
        setupAdminActions();
    } else if (role === 'teacher') {
        panel.innerHTML = getTeacherPanel();
        setupTeacherActions();
    } else {
        panel.innerHTML = getStudentPanel();
        setupStudentActions();
    }
}

// Панель администратора
function getAdminPanel() {
    return `
        <div class="panel-header">
            <h2><i class="fas fa-user-shield"></i> Административная панель</h2>
        </div>
        
        <div class="panel-actions">
            <div class="panel-action" data-action="teachers-list">
                <div class="action-icon">
                    <i class="fas fa-users"></i>
                </div>
                <h3>Список учителей</h3>
                <p>Просмотр и управление преподавателями</p>
            </div>
            
            <div class="panel-action" data-action="create-student">
                <div class="action-icon">
                    <i class="fas fa-user-plus"></i>
                </div>
                <h3>Добавить ученика</h3>
                <p>Создание новой учетной записи</p>
            </div>
            
            <div class="panel-action" data-action="manage-classes">
                <div class="action-icon">
                    <i class="fas fa-door-open"></i>
                </div>
                <h3>Управление классами</h3>
                <p>Создание и редактирование классов</p>
            </div>
            
            <div class="panel-action" data-action="system-reports">
                <div class="action-icon">
                    <i class="fas fa-chart-bar"></i>
                </div>
                <h3>Отчеты системы</h3>
                <p>Статистика и аналитика</p>
            </div>
        </div>
        
        <div class="results-area">
            <h3>Результаты операций</h3>
            <div class="results-content" id="admin-results">
                <p class="empty-state">Выберите действие для отображения результатов</p>
            </div>
        </div>
    `;
}

// Панель учителя
function getTeacherPanel() {
    return `
        <div class="panel-header">
            <h2><i class="fas fa-chalkboard-teacher"></i> Учительская панель</h2>
        </div>
        
        <div class="panel-actions">
            <div class="panel-action" data-action="class-students">
                <div class="action-icon">
                    <i class="fas fa-users"></i>
                </div>
                <h3>Список класса</h3>
                <p>Просмотр учеников вашего класса</p>
            </div>
            
            <div class="panel-action" data-action="mark-attendance">
                <div class="action-icon">
                    <i class="fas fa-clipboard-check"></i>
                </div>
                <h3>Отметить посещаемость</h3>
                <p>Внесение данных о присутствии</p>
            </div>
            
            <div class="panel-action" data-action="create-schedule">
                <div class="action-icon">
                    <i class="fas fa-calendar-plus"></i>
                </div>
                <h3>Создать расписание</h3>
                <p>Добавление уроков в расписание</p>
            </div>
            
            <div class="panel-action" data-action="view-schedule">
                <div class="action-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <h3>Просмотр расписания</h3>
                <p>Расписание уроков по дням</p>
            </div>
        </div>
        
        <div class="results-area">
            <h3>Результаты операций</h3>
            <div class="results-content" id="teacher-results">
                <p class="empty-state">Выберите действие для отображения результатов</p>
            </div>
        </div>
    `;
}

// Панель ученика
function getStudentPanel() {
    return `
        <div class="panel-header">
            <h2><i class="fas fa-user-graduate"></i> Панель ученика</h2>
        </div>
        
        <div class="panel-actions">
            <div class="panel-action" data-action="my-grades">
                <div class="action-icon">
                    <i class="fas fa-star"></i>
                </div>
                <h3>Мои оценки</h3>
                <p>Просмотр успеваемости</p>
            </div>
            
            <div class="panel-action" data-action="my-attendance">
                <div class="action-icon">
                    <i class="fas fa-calendar-check"></i>
                </div>
                <h3>Моя посещаемость</h3>
                <p>История пропусков уроков</p>
            </div>
            
            <div class="panel-action" data-action="class-schedule">
                <div class="action-icon">
                    <i class="fas fa-calendar"></i>
                </div>
                <h3>Расписание класса</h3>
                <p>Расписание уроков на неделю</p>
            </div>
            
            <div class="panel-action" data-action="classmates">
                <div class="action-icon">
                    <i class="fas fa-users"></i>
                </div>
                <h3>Одноклассники</h3>
                <p>Список учеников в классе</p>
            </div>
        </div>
        
        <div class="results-area">
            <h3>Результаты операций</h3>
            <div class="results-content" id="student-results">
                <p class="empty-state">Выберите действие для отображения результатов</p>
            </div>
        </div>
    `;
}

// Настройка действий администратора
function setupAdminActions() {
    document.querySelectorAll('#panel-content .panel-action').forEach(action => {
        action.addEventListener('click', () => {
            const actionType = action.dataset.action;
            handleAdminAction(actionType);
        });
    });
}

// Настройка действий учителя
function setupTeacherActions() {
    document.querySelectorAll('#panel-content .panel-action').forEach(action => {
        action.addEventListener('click', () => {
            const actionType = action.dataset.action;
            handleTeacherAction(actionType);
        });
    });
}

// Настройка действий ученика
function setupStudentActions() {
    document.querySelectorAll('#panel-content .panel-action').forEach(action => {
        action.addEventListener('click', () => {
            const actionType = action.dataset.action;
            handleStudentAction(actionType);
        });
    });
}

// API запросы
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            credentials: 'include',
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.location.href = 'index.html';
                return null;
            }
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Ошибка ${response.status}`);
        }
        
        if (response.status === 204) return null;
        return await response.json();
        
    } catch (error) {
        console.error('API Error:', error.message);
        showNotification(`Ошибка: ${error.message}`, 'error');
        throw error;
    }
}

// Обработка действий администратора
async function handleAdminAction(action) {
    const results = document.getElementById('admin-results');
    if (!results) return;
    
    try {
        switch (action) {
            case 'teachers-list':
                results.innerHTML = '<div class="loading"><span class="spinner"></span> Загрузка...</div>';
                const teachers = await apiRequest('/teachers_list');
                
                if (Array.isArray(teachers) && teachers.length > 0) {
                    let html = '<table class="table"><thead><tr><th>ID</th><th>ФИО</th><th>Email</th></tr></thead><tbody>';
                    teachers.forEach(teacher => {
                        html += `<tr>
                            <td>${teacher.id}</td>
                            <td>${teacher.full_name}</td>
                            <td>${teacher.email}</td>
                        </tr>`;
                    });
                    html += '</tbody></table>';
                    results.innerHTML = html;
                    showNotification('Список учителей загружен', 'success');
                } else {
                    results.innerHTML = '<p class="empty-state">Нет данных о учителях</p>';
                }
                break;
                
            case 'create-student':
                results.innerHTML = `
                    <h4>Добавление нового ученика</h4>
                    <form onsubmit="createStudent(event)" style="margin-top:20px;">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="new-student-email" class="form-control" placeholder="student@school.ru" required>
                        </div>
                        <div class="form-group">
                            <label>ФИО</label>
                            <input type="text" id="new-student-name" class="form-control" placeholder="Иванов Иван Иванович" required>
                        </div>
                        <div class="form-group">
                            <label>Пароль</label>
                            <input type="password" id="new-student-password" class="form-control" placeholder="Не менее 6 символов" required>
                        </div>
                        <div class="form-group">
                            <label>Класс</label>
                            <input type="number" id="new-student-class" class="form-control" value="1" min="1" max="11" required>
                        </div>
                        <button type="submit" class="btn btn-primary">Создать</button>
                    </form>
                `;
                break;
        }
    } catch (error) {
        results.innerHTML = `<div style="color:#dc3545;padding:12px;background:#f8d7da;border-radius:4px;border:1px solid#f5c6cb;">
            <strong>Ошибка:</strong> ${error.message}
        </div>`;
    }
}

// Обработка действий учителя
async function handleTeacherAction(action) {
    const results = document.getElementById('teacher-results');
    if (!results) return;
    
    try {
        switch (action) {
            case 'class-students':
                const classId = prompt('Введите ID класса:');
                if (!classId) return;
                
                results.innerHTML = '<div class="loading"><span class="spinner"></span> Загрузка...</div>';
                const students = await apiRequest(`/teacher/${classId}/students`);
                
                if (Array.isArray(students) && students.length > 0) {
                    let html = `<h4>Ученики класса ${classId}</h4>`;
                    html += '<table class="table"><thead><tr><th>ID</th><th>ФИО</th><th>Email</th></tr></thead><tbody>';
                    students.forEach(student => {
                        html += `<tr>
                            <td>${student.id}</td>
                            <td>${student.full_name}</td>
                            <td>${student.email}</td>
                        </tr>`;
                    });
                    html += '</tbody></table>';
                    results.innerHTML = html;
                    showNotification('Список учеников загружен', 'success');
                } else {
                    results.innerHTML = '<p class="empty-state">В классе нет учеников</p>';
                }
                break;
                
            case 'mark-attendance':
                results.innerHTML = `
                    <h4>Отметка посещаемости</h4>
                    <form onsubmit="markAttendance(event)" style="margin-top:20px;">
                        <div class="form-group">
                            <label>ID ученика</label>
                            <input type="number" id="attendance-student-id" class="form-control" placeholder="1" required>
                        </div>
                        <div class="form-group">
                            <label>ID предмета</label>
                            <input type="number" id="attendance-subject-id" class="form-control" placeholder="1" required>
                        </div>
                        <div class="form-group">
                            <label>Статус</label>
                            <select id="attendance-status" class="form-control">
                                <option value="present">Присутствовал</option>
                                <option value="absent">Отсутствовал</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Дата урока</label>
                            <input type="date" id="attendance-date" class="form-control" required>
                        </div>
                        <button type="submit" class="btn btn-primary">Отметить</button>
                    </form>
                `;
                break;
        }
    } catch (error) {
        results.innerHTML = `<div style="color:#dc3545;padding:12px;background:#f8d7da;border-radius:4px;border:1px solid#f5c6cb;">
            <strong>Ошибка:</strong> ${error.message}
        </div>`;
    }
}

// Обработка действий ученика
async function handleStudentAction(action) {
    const results = document.getElementById('student-results');
    if (!results) return;
    
    try {
        switch (action) {
            case 'my-grades':
                results.innerHTML = '<div class="loading"><span class="spinner"></span> Загрузка оценок...</div>';
                
                setTimeout(() => {
                    results.innerHTML = `
                        <h4>Мои оценки</h4>
                        <table class="table">
                            <thead>
                                <tr><th>Предмет</th><th>Оценки</th><th>Средний балл</th></tr>
                            </thead>
                            <tbody>
                                <tr><td>Математика</td><td>5, 4, 5</td><td>4.67</td></tr>
                                <tr><td>Русский язык</td><td>4, 4, 5</td><td>4.33</td></tr>
                                <tr><td>История</td><td>5, 5, 5</td><td>5.00</td></tr>
                            </tbody>
                        </table>
                    `;
                    showNotification('Оценки загружены', 'success');
                }, 1000);
                break;
        }
    } catch (error) {
        results.innerHTML = `<div style="color:#dc3545;padding:12px;background:#f8d7da;border-radius:4px;border:1px solid#f5c6cb;">
            <strong>Ошибка:</strong> ${error.message}
        </div>`;
    }
}

// Создание ученика (админ)
async function createStudent(event) {
    event.preventDefault();
    
    const data = {
        email: document.getElementById('new-student-email').value,
        full_name: document.getElementById('new-student-name').value,
        password: document.getElementById('new-student-password').value,
        class_id: parseInt(document.getElementById('new-student-class').value)
    };
    
    try {
        const result = await apiRequest('/students', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        showNotification(`Ученик ${result.full_name} создан`, 'success');
        const adminResults = document.getElementById('admin-results');
        if (adminResults) {
            adminResults.innerHTML = `
                <div style="background:#d4edda;padding:16px;border-radius:4px;border:1px solid #c3e6cb;color:#155724;">
                    <h4>Ученик создан успешно</h4>
                    <p><strong>ID:</strong> ${result.id}</p>
                    <p><strong>ФИО:</strong> ${result.full_name}</p>
                    <p><strong>Email:</strong> ${result.email}</p>
                    <p><strong>Класс:</strong> ${result.class_id}</p>
                </div>
            `;
        }
    } catch (error) {
        showNotification(`Ошибка: ${error.message}`, 'error');
    }
}

// Отметка посещаемости (учитель)
async function markAttendance(event) {
    event.preventDefault();
    
    const data = {
        student_id: parseInt(document.getElementById('attendance-student-id').value),
        subject_id: parseInt(document.getElementById('attendance-subject-id').value),
        status: document.getElementById('attendance-status').value,
        lesson_date: document.getElementById('attendance-date').value
    };
    
    try {
        const result = await apiRequest('/attendance/mark', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        showNotification('Посещаемость отмечена', 'success');
        const teacherResults = document.getElementById('teacher-results');
        if (teacherResults) {
            teacherResults.innerHTML = `
                <div style="background:#d4edda;padding:16px;border-radius:4px;border:1px solid #c3e6cb;color:#155724;">
                    <h4>Посещаемость отмечена</h4>
                    <p><strong>ID записи:</strong> ${result.id}</p>
                    <p><strong>Статус:</strong> ${result.status}</p>
                    <p><strong>Дата:</strong> ${result.lesson_date}</p>
                </div>
            `;
        }
    } catch (error) {
        showNotification(`Ошибка: ${error.message}`, 'error');
    }
}

// Переключение страниц
function switchPage(pageId) {
    // Скрываем все страницы
    document.querySelectorAll('.page').forEach(page => {
        if (page.classList.contains('active')) {
            page.classList.remove('active');
        }
    });
    
    // Показываем выбранную страницу
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Обновляем активные кнопки
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.classList.contains('active')) {
            btn.classList.remove('active');
        }
    });
    
    const activeBtn = document.querySelector(`.nav-btn[data-page="${pageId.replace('-page', '')}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// Загрузка расписания
async function loadSchedule() {
    const scheduleGrid = document.getElementById('schedule-grid');
    if (!scheduleGrid) return;
    
    // Имитация данных
    scheduleGrid.innerHTML = `
        <div class="day-card">
            <div class="day-header">
                <h3>Понедельник</h3>
                <div class="day-date">12 марта</div>
            </div>
            <div class="lessons-list">
                <div class="lesson-item">
                    <div class="lesson-time">09:00-09:45</div>
                    <div class="lesson-subject">Математика</div>
                    <div class="lesson-teacher">Иванова М.С.</div>
                </div>
                <div class="lesson-item">
                    <div class="lesson-time">10:00-10:45</div>
                    <div class="lesson-subject">Русский язык</div>
                    <div class="lesson-teacher">Петрова О.И.</div>
                </div>
            </div>
        </div>
        
        <div class="day-card">
            <div class="day-header">
                <h3>Вторник</h3>
                <div class="day-date">13 марта</div>
            </div>
            <div class="lessons-list">
                <div class="lesson-item">
                    <div class="lesson-time">09:00-09:45</div>
                    <div class="lesson-subject">История</div>
                    <div class="lesson-teacher">Сидоров А.В.</div>
                </div>
            </div>
        </div>
    `;
}

// Выход
async function logout() {
    try {
        await fetch(`${API_BASE_URL}/auth/logout`, { 
            method: 'POST',
            credentials: 'include'
        });
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = 'index.html';
    }
}

// Инициализация dashboard
async function initDashboard() {
    console.log('Инициализация dashboard...');
    
    // Сначала проверяем авторизацию
    const user = await checkAuth();
    if (!user) {
        console.log('Пользователь не авторизован, завершаем инициализацию');
        return;
    }
    
    console.log('Пользователь авторизован, обновляем UI');
    currentUser = user;
    updateUserProfile(user);
    
    // Показываем dashboard
    const dashboardElement = document.querySelector('.dashboard');
    if (dashboardElement) {
        dashboardElement.style.display = 'block';
    }
    
    // Навигация
    document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = btn.dataset.page;
            if (pageId === 'logout') {
                logout();
            } else {
                switchPage(`${pageId}-page`);
            }
        });
    });
    
    // Кнопка выхода
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Вы уверены, что хотите выйти?')) {
                logout();
            }
        });
    }
    
    // Расписание
    const prevWeekBtn = document.getElementById('prev-week');
    const nextWeekBtn = document.getElementById('next-week');
    
    if (prevWeekBtn) {
        prevWeekBtn.addEventListener('click', () => {
            loadSchedule();
        });
    }
    
    if (nextWeekBtn) {
        nextWeekBtn.addEventListener('click', () => {
            loadSchedule();
        });
    }
    
    // Загружаем начальные данные
    loadSchedule();
    
    console.log('Dashboard инициализирован');
}

// Запускаем инициализацию при загрузке страницы
document.addEventListener('DOMContentLoaded', initDashboard);

// Глобальные функции для вызова из HTML
window.createStudent = createStudent;
window.markAttendance = markAttendance;