const API_BASE_URL = 'http://localhost:8000';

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

// Переключение вкладок
document.addEventListener('DOMContentLoaded', () => {
    // Переключение вкладок
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
            document.getElementById(`${tabName}-form`).classList.add('active');
            
            if (tabName === 'login') {
                document.getElementById('login-form').reset();
            } else {
                document.getElementById('register-form').reset();
            }
        });
    });
    
    // Показать/скрыть поле класса
    const roleSelect = document.getElementById('register-role');
    if (roleSelect) {
        roleSelect.addEventListener('change', function() {
            const classField = document.getElementById('class-field');
            classField.style.display = this.value === 'student' ? 'block' : 'none';
        });
    }
    
    // Вход
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="spinner"></span> Вход...';
            submitBtn.disabled = true;
            
            try {
                console.log('Отправка запроса на вход...');
                
                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password }),
                    credentials: 'include'
                });
                
                console.log('Статус ответа:', response.status);
                
                if (!response.ok) {
                    let errorMessage = 'Ошибка входа';
                    try {
                        const errorData = await response.json();
                        errorMessage = errorData.detail || errorData.message || errorMessage;
                    } catch {
                        errorMessage = `HTTP ${response.status}`;
                    }
                    throw new Error(errorMessage);
                }
                
                const data = await response.json();
                console.log('Успешный вход:', data);
                
                showNotification(`Добро пожаловать, ${data.user?.full_name || email}`, 'success');
                
                // Делаем небольшую задержку перед переходом
                setTimeout(() => {
                    console.log('Перенаправление на dashboard.html...');
                    window.location.href = 'dashboard.html';
                }, 800);
                
            } catch (error) {
                console.error('Ошибка входа:', error);
                showNotification(`Ошибка: ${error.message}`, 'error');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Регистрация
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const role = document.getElementById('register-role').value;
            const email = document.getElementById('register-email').value;
            const full_name = document.getElementById('register-name').value;
            const password = document.getElementById('register-password').value;
            
            const registerData = { email, full_name, password };
            
            if (role === 'student') {
                registerData.class_id = parseInt(document.getElementById('register-class').value);
            }
            
            const endpoint = role === 'student' ? '/auth/register/student' : '/auth/register/teacher';
            
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="spinner"></span> Регистрация...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(registerData)
                });
                
                if (!response.ok) {
                    let errorMessage = 'Ошибка регистрации';
                    try {
                        const errorData = await response.json();
                        errorMessage = errorData.detail || errorData.message || errorMessage;
                    } catch {
                        errorMessage = `HTTP ${response.status}`;
                    }
                    throw new Error(errorMessage);
                }
                
                const data = await response.json();
                showNotification(`Успешная регистрация! Теперь войдите в систему`, 'success');
                
                // Переходим на вкладку входа
                document.querySelector('.auth-tab[data-tab="login"]').click();
                document.getElementById('login-email').value = email;
                document.getElementById('login-password').value = password;
                
            } catch (error) {
                showNotification(`Ошибка: ${error.message}`, 'error');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});