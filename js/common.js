// Common functionality across all pages

// Theme Management
class ThemeManager {
    constructor() {
        this.init();
    }

    init() {
        // Load saved theme or default to light
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);
        
        // Add event listener for theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    setTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }

    toggleTheme() {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }
}

// Toast Notifications
class ToastManager {
    constructor() {
        this.container = document.getElementById('toast-container');
    }

    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast-notification transform transition-all duration-300 translate-x-full`;
        
        const bgColor = this.getBackgroundColor(type);
        const icon = this.getIcon(type);
        
        toast.innerHTML = `
            <div class="${bgColor} text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm">
                <i class="fas ${icon}"></i>
                <span class="font-medium">${message}</span>
                <button class="toast-close ml-2 hover:text-gray-200 transition-colors">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        this.container.appendChild(toast);

        // Add close functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.remove(toast));

        // Trigger animation
        setTimeout(() => {
            toast.classList.remove('translate-x-full');
        }, 100);

        // Auto remove
        setTimeout(() => {
            this.remove(toast);
        }, duration);

        return toast;
    }

    remove(toast) {
        toast.classList.add('translate-x-full');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    getBackgroundColor(type) {
        // Use a unified blue-gray palette for toast notifications. Success and info share the same blue tone to maintain a cohesive look.
        const colors = {
            success: 'bg-blue-500',
            error: 'bg-red-500',
            warning: 'bg-yellow-500',
            info: 'bg-blue-500'
        };
        return colors[type] || colors.info;
    }

    getIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }
}

// Scroll to Top Button
class ScrollToTop {
    constructor() {
        this.button = document.getElementById('scroll-to-top');
        this.init();
    }

    init() {
        if (!this.button) return;

        window.addEventListener('scroll', () => this.toggleButton());
        this.button.addEventListener('click', () => this.scrollToTop());
    }

    toggleButton() {
        if (window.pageYOffset > 300) {
            this.button.classList.remove('scale-0');
            this.button.classList.add('scale-100');
        } else {
            this.button.classList.remove('scale-100');
            this.button.classList.add('scale-0');
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// Mobile Menu
class MobileMenu {
    constructor() {
        this.button = document.getElementById('mobile-menu-button');
        this.menu = document.getElementById('mobile-menu');
        this.init();
    }

    init() {
        if (!this.button || !this.menu) return;

        this.button.addEventListener('click', () => this.toggle());
        
        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!this.button.contains(e.target) && !this.menu.contains(e.target)) {
                this.close();
            }
        });
    }

    toggle() {
        this.menu.classList.toggle('hidden');
    }

    close() {
        this.menu.classList.add('hidden');
    }
}

// Favorites Manager
class FavoritesManager {
    static add(car) {
        const favorites = this.getAll();
        if (!favorites.find(fav => fav.id === car.id)) {
            favorites.push(car);
            localStorage.setItem('favorites', JSON.stringify(favorites));
            return true;
        }
        return false;
    }

    static remove(carId) {
        const favorites = this.getAll();
        const filtered = favorites.filter(fav => fav.id !== carId);
        localStorage.setItem('favorites', JSON.stringify(filtered));
        return filtered.length < favorites.length;
    }

    static getAll() {
        try {
            return JSON.parse(localStorage.getItem('favorites')) || [];
        } catch {
            return [];
        }
    }

    static isFavorite(carId) {
        return this.getAll().some(fav => fav.id === carId);
    }

    static clear() {
        localStorage.removeItem('favorites');
    }

    static count() {
        return this.getAll().length;
    }
}

// Compare Manager
class CompareManager {
    static add(car) {
        const compared = this.getAll();
        if (compared.length >= 3) return false;
        
        if (!compared.find(comp => comp.id === car.id)) {
            compared.push(car);
            localStorage.setItem('compare', JSON.stringify(compared));
            return true;
        }
        return false;
    }

    static remove(carId) {
        const compared = this.getAll();
        const filtered = compared.filter(comp => comp.id !== carId);
        localStorage.setItem('compare', JSON.stringify(filtered));
        return filtered.length < compared.length;
    }

    static getAll() {
        try {
            return JSON.parse(localStorage.getItem('compare')) || [];
        } catch {
            return [];
        }
    }

    static isCompared(carId) {
        return this.getAll().some(comp => comp.id === carId);
    }

    static clear() {
        localStorage.removeItem('compare');
    }

    static count() {
        return this.getAll().length;
    }
}

// Car Data Manager
class CarDataManager {
    static async loadCars() {
        try {
            const response = await fetch('cars.json');
            if (!response.ok) throw new Error('Failed to load cars');
            return await response.json();
        } catch (error) {
            console.error('Error loading cars:', error);
            return [];
        }
    }

    static formatPrice(price, currency = 'EUR') {
        return new Intl.NumberFormat('ro-RO', {
            style: 'currency',
            currency: currency
        }).format(price);
    }

    static formatConsumption(consumption) {
        return `${consumption} L/100km`;
    }
}

// Utility Functions
class Utils {
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static formatDate(date) {
        return new Intl.DateTimeFormat('ro-RO').format(new Date(date));
    }

    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static validatePhone(phone) {
        const re = /^[+]?[\d\s\-\(\)]{10,}$/;
        return re.test(phone.replace(/\s/g, ''));
    }

    static exportToJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadFile(blob, filename);
    }

    static exportToCSV(data, filename) {
        if (!data.length) return;
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
                }).join(',')
            )
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        this.downloadFile(blob, filename);
    }

    static downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize common functionality
document.addEventListener('DOMContentLoaded', () => {
    // Initialize managers
    window.themeManager = new ThemeManager();
    window.toastManager = new ToastManager();
    window.scrollToTop = new ScrollToTop();
    window.mobileMenu = new MobileMenu();
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fade-in-up {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .animate-fade-in-up {
            animation: fade-in-up 0.8s ease-out;
        }
        
        .animation-delay-300 {
            animation-delay: 0.3s;
            animation-fill-mode: both;
        }
        
        .animation-delay-600 {
            animation-delay: 0.6s;
            animation-fill-mode: both;
        }
        
        .card-hover-effect {
            transition: all 0.3s ease;
        }
        
        .card-hover-effect:hover {
            transform: translateY(-8px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        
        .loading-shimmer {
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: shimmer 2s infinite;
        }
        
        .dark .loading-shimmer {
            background: linear-gradient(90deg, #374151 25%, #4b5563 50%, #374151 75%);
            background-size: 200% 100%;
        }
        
        @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
    `;
    document.head.appendChild(style);
});