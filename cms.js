/**
 * CMS.js - API Version
 * Handles Authentication via Laravel Sanctum and API Communication
 */

// ========== Configuration ==========
const API_BASE_URL = '/api'; // Change to full URL if backend is on different domain (e.g., 'http://localhost:8000/api')
const TOKEN_KEY = 'auth_token';

// ========== Helper Functions ==========

/**
 * Fetch with automatic Bearer token attachment
 */
async function fetchWithAuth(url, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers = {
        ...options.headers,
    };

    // Add Authorization header if token exists
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    // Don't set Content-Type for FormData (browser sets it automatically with boundary)
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    // Handle 401 Unauthorized
    if (response.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        if (window.location.pathname !== '/admin.html') {
            window.location.href = 'admin.html';
        }
    }

    return response;
}

/**
 * Display error message
 */
function showError(message) {
    alert('خطأ: ' + message);
}

// ========== Authentication ==========

async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'فشل تسجيل الدخول');
        }

        const data = await response.json();
        localStorage.setItem(TOKEN_KEY, data.access_token);
        return true;
    } catch (error) {
        console.error('Login error:', error);
        return false;
    }
}

async function logout() {
    try {
        await fetchWithAuth(`${API_BASE_URL}/logout`, { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = 'admin.html';
    }
}

function checkAuth() {
    return !!localStorage.getItem(TOKEN_KEY);
}

// ========== Schools Management ==========

async function renderSchoolsAdmin() {
    const list = document.getElementById('schools-list');
    if (!list) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/schools`);
        const schools = await response.json();

        list.innerHTML = schools.map(school => `
            <div class="list-item">
                <div>
                    <strong>${school.title}</strong>
                    <span style="font-size:0.8rem; color:#666;">(${school.badge || ''})</span>
                </div>
                <div class="item-actions">
                    <button class="btn-edit" onclick="editSchool(${school.id})">تعديل</button>
                    <button class="btn-delete" onclick="deleteSchool(${school.id})">حذف</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error fetching schools:', error);
        showError('فشل تحميل المدارس');
    }
}

async function editSchool(id) {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/schools/${id}`);
        const school = await response.json();

        document.getElementById('school-id').value = school.id;
        document.getElementById('school-title').value = school.title;
        document.getElementById('school-badge').value = school.badge || '';
        document.getElementById('school-subtitle').value = school.subtitle || '';
        document.getElementById('school-schedule').value = (school.schedule || []).join('\n');

        document.getElementById('school-modal-title').textContent = 'تعديل مدرسة';
        openModal('school-modal');
    } catch (error) {
        console.error('Error loading school:', error);
        showError('فشل تحميل بيانات المدرسة');
    }
}

async function deleteSchool(id) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
        await fetchWithAuth(`${API_BASE_URL}/schools/${id}`, { method: 'DELETE' });
        renderSchoolsAdmin();
    } catch (error) {
        console.error('Error deleting school:', error);
        showError('فشل حذف المدرسة');
    }
}

async function handleSchoolSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('school-id').value;
    const formData = new FormData();

    formData.append('title', document.getElementById('school-title').value);
    formData.append('badge', document.getElementById('school-badge').value);
    formData.append('subtitle', document.getElementById('school-subtitle').value);

    // Handle schedule array
    const scheduleText = document.getElementById('school-schedule').value;
    const scheduleArray = scheduleText.split('\n').filter(line => line.trim() !== '');
    scheduleArray.forEach((line, index) => {
        formData.append(`schedule[${index}]`, line);
    });

    // Handle image file
    const imageInput = document.getElementById('school-image');
    if (imageInput && imageInput.files.length > 0) {
        formData.append('image', imageInput.files[0]);
    }

    try {
        const url = id ? `${API_BASE_URL}/schools/${id}` : `${API_BASE_URL}/schools`;
        await fetchWithAuth(url, {
            method: 'POST',
            body: formData,
        });

        closeModal('school-modal');
        renderSchoolsAdmin();
        document.getElementById('school-form').reset();
        document.getElementById('school-id').value = '';
    } catch (error) {
        console.error('Error saving school:', error);
        showError('فشل حفظ المدرسة');
    }
}

// ========== News Management ==========

async function renderNewsAdmin() {
    const list = document.getElementById('news-list');
    if (!list) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/news`);
        const news = await response.json();

        list.innerHTML = news.map(item => `
            <div class="list-item">
                <div>
                    <strong>${item.title}</strong>
                    <span style="font-size:0.8rem; color:#666;"> - ${item.date}</span>
                </div>
                <div class="item-actions">
                    <button class="btn-edit" onclick="editNews(${item.id})">تعديل</button>
                    <button class="btn-delete" onclick="deleteNews(${item.id})">حذف</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error fetching news:', error);
        showError('فشل تحميل الأخبار');
    }
}

async function editNews(id) {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/news/${id}`);
        const item = await response.json();

        document.getElementById('news-id').value = item.id;
        document.getElementById('news-title').value = item.title;
        document.getElementById('news-date').value = item.date;
        document.getElementById('news-content').value = item.content;

        document.getElementById('news-modal-title').textContent = 'تعديل خبر';
        openModal('news-modal');
    } catch (error) {
        console.error('Error loading news:', error);
        showError('فشل تحميل بيانات الخبر');
    }
}

async function deleteNews(id) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
        await fetchWithAuth(`${API_BASE_URL}/news/${id}`, { method: 'DELETE' });
        renderNewsAdmin();
    } catch (error) {
        console.error('Error deleting news:', error);
        showError('فشل حذف الخبر');
    }
}

async function handleNewsSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('news-id').value;
    const formData = new FormData();

    formData.append('title', document.getElementById('news-title').value);
    formData.append('date', document.getElementById('news-date').value);
    formData.append('content', document.getElementById('news-content').value);

    // Handle image file
    const imageInput = document.getElementById('news-image');
    if (imageInput && imageInput.files.length > 0) {
        formData.append('image', imageInput.files[0]);
    }

    try {
        const url = id ? `${API_BASE_URL}/news/${id}` : `${API_BASE_URL}/news`;
        await fetchWithAuth(url, {
            method: 'POST',
            body: formData,
        });

        closeModal('news-modal');
        renderNewsAdmin();
        document.getElementById('news-form').reset();
        document.getElementById('news-id').value = '';
    } catch (error) {
        console.error('Error saving news:', error);
        showError('فشل حفظ الخبر');
    }
}

// ========== Settings Management ==========

async function handleSettingsSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-username').value; // Using existing ID as 'name'
    const email = document.getElementById('new-email')?.value || 'admin@equestrian.com'; // Added new-email or keep default
    const password = document.getElementById('new-password').value;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/settings`, {
            method: 'PUT',
            body: JSON.stringify({
                name: name,
                email: email,
                password: password || undefined
            })
        });

        if (!response.ok) throw new Error('فشل التحديث');

        alert('تم تحديث بيانات الدخول بنجاح! يرجى تسجيل الدخول مرة أخرى.');
        logout();
    } catch (error) {
        console.error('Settings update error:', error);
        showError('فشل تحديث البيانات');
    }
}

async function renderGalleryAdmin() {
    const list = document.getElementById('gallery-list');
    if (!list) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/gallery`);
        const gallery = await response.json();

        list.innerHTML = gallery.map(item => `
            <div class="list-item">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${item.image_url}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;">
                    <strong>${item.title}</strong>
                </div>
                <div class="item-actions">
                    <button class="btn-edit" onclick="editGallery(${item.id})">تعديل</button>
                    <button class="btn-delete" onclick="deleteGallery(${item.id})">حذف</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error fetching gallery:', error);
        showError('فشل تحميل المعرض');
    }
}

async function editGallery(id) {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/gallery/${id}`);
        const item = await response.json();

        document.getElementById('gallery-id').value = item.id;
        document.getElementById('gallery-title').value = item.title;

        document.getElementById('gallery-modal-title').textContent = 'تعديل صورة';
        openModal('gallery-modal');
    } catch (error) {
        console.error('Error loading gallery item:', error);
        showError('فشل تحميل بيانات الصورة');
    }
}

async function deleteGallery(id) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
        await fetchWithAuth(`${API_BASE_URL}/gallery/${id}`, { method: 'DELETE' });
        renderGalleryAdmin();
    } catch (error) {
        console.error('Error deleting gallery item:', error);
        showError('فشل حذف الصورة');
    }
}

async function handleGallerySubmit(e) {
    e.preventDefault();
    const id = document.getElementById('gallery-id').value;
    const formData = new FormData();

    formData.append('title', document.getElementById('gallery-title').value);

    // Handle image file
    const imageInput = document.getElementById('gallery-image');
    if (imageInput && imageInput.files.length > 0) {
        formData.append('image', imageInput.files[0]);
    } else if (!id) {
        showError('يرجى اختيار صورة');
        return;
    }

    try {
        const url = id ? `${API_BASE_URL}/gallery/${id}` : `${API_BASE_URL}/gallery`;
        await fetchWithAuth(url, {
            method: 'POST',
            body: formData,
        });

        closeModal('gallery-modal');
        renderGalleryAdmin();
        document.getElementById('gallery-form').reset();
        document.getElementById('gallery-id').value = '';
    } catch (error) {
        console.error('Error saving gallery item:', error);
        showError('فشل حفظ الصورة');
    }
}

// ========== Public Pages Rendering ==========

async function renderSchoolsPublic() {
    const wrapper = document.querySelector('.schedules-wrapper');
    if (!wrapper) return;

    try {
        const response = await fetch(`${API_BASE_URL}/schools`);
        const schools = await response.json();

        wrapper.innerHTML = schools.map(school => {
            const scheduleHTML = (school.schedule || []).map(slot => {
                const parts = slot.split(' ');
                let num = '';
                let time = slot;

                if (parts.length > 1 && !isNaN(parts[0])) {
                    num = parts[0];
                    time = parts.slice(1).join(' ');
                }

                return `<div class="time-slot"><span>${num}</span> <span>${time}</span></div>`;
            }).join('');

            return `
            <div class="school-card">
                <div class="school-image">
                    <img src="${school.image_url || 'assets/default.png'}" alt="${school.title}">
                    <div class="school-badge">${school.badge || ''}</div>
                </div>
                <div class="school-content">
                    <h3>${school.title}</h3>
                    <p class="schedule-subtitle">${school.subtitle || ''}</p>
                    <div class="schedule-grid">
                        ${scheduleHTML}
                    </div>
                </div>
            </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error rendering schools:', error);
    }
}

async function renderNewsPublic() {
    const grid = document.querySelector('.news-grid');
    if (!grid) return;

    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        const news = await response.json();

        grid.innerHTML = news.map(item => `
            <article class="news-card fade-in appear">
                <div class="news-image">
                    <img src="${item.image_url || 'assets/default.png'}" alt="${item.title}">
                    <div class="news-date">${item.date}</div>
                </div>
                <div class="news-content">
                    <h3>${item.title}</h3>
                    <p>${item.content.substring(0, 100)}...</p>
                    <button class="read-more" style="background:none; border:none; cursor:pointer; padding:0;" onclick="openPublicNewsModal(${item.id})">اقرأ المزيد &larr;</button>
                </div>
            </article>
        `).join('');

        injectPublicNewsModal();
    } catch (error) {
        console.error('Error rendering news:', error);
    }
}

function injectPublicNewsModal() {
    if (document.getElementById('public-news-modal')) return;

    const modalHTML = `
    <div id="public-news-modal" class="modal" onclick="closePublicNewsModal(event)">
        <div class="modal-content" onclick="event.stopPropagation()">
            <div class="close-modal" onclick="closePublicNewsModal(event)">✕</div>
            <img id="modal-news-image" class="news-detail-image" src="" alt="">
            <span id="modal-news-date" class="news-detail-date"></span>
            <h2 id="modal-news-title" class="news-detail-title"></h2>
            <div id="modal-news-content" class="news-detail-text"></div>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

async function openPublicNewsModal(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${id}`);
        const item = await response.json();

        document.getElementById('modal-news-image').src = item.image_url || 'assets/default.png';
        document.getElementById('modal-news-date').textContent = item.date;
        document.getElementById('modal-news-title').textContent = item.title;
        document.getElementById('modal-news-content').textContent = item.content;

        document.getElementById('public-news-modal').style.display = 'flex';
    } catch (error) {
        console.error('Error loading news detail:', error);
    }
}

function closePublicNewsModal(e) {
    if (e) e.preventDefault();
    document.getElementById('public-news-modal').style.display = 'none';
}

async function renderGalleryPublic() {
    const grid = document.querySelector('.gallery-grid');
    if (!grid) return;

    try {
        const response = await fetch(`${API_BASE_URL}/gallery`);
        const gallery = await response.json();

        grid.innerHTML = gallery.map(item => `
            <div class="gallery-item fade-in appear">
                <img src="${item.image_url}" alt="${item.title}">
                <div class="overlay">
                    <p>${item.title}</p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error rendering gallery:', error);
    }
}

// ========== Login Page Handler ==========
if (document.getElementById('login-form')) {
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('login-error');

        if (await login(email, password)) {
            window.location.href = 'dashboard.html';
        } else {
            errorMsg.style.display = 'block';
            errorMsg.textContent = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
        }
    });
}

// ========== Auto-run on Public Pages ==========
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.schedules-wrapper')) {
        renderSchoolsPublic();
    }
    if (document.querySelector('.news-grid')) {
        renderNewsPublic();
    }
    if (document.querySelector('.gallery-grid')) {
        renderGalleryPublic();
    }

    // Contact Form Handler (unchanged - sends mailto)
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
});

function handleContactSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;

    const subject = encodeURIComponent(`New Contact Message from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);

    window.location.href = `mailto:armedforcesequestrianclub@gmail.com?subject=${subject}&body=${body}`;
}
