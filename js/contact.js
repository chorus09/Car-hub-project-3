// Contact page functionality
class ContactPage {
    constructor() {
        this.form = document.getElementById('test-drive-form');
        this.carModelSelect = document.getElementById('car-model');
        this.testDateInput = document.getElementById('test-date');
        this.successModal = document.getElementById('success-modal');
        this.closeModalBtn = document.getElementById('close-modal');
        
        this.init();
    }

    async init() {
        await this.populateCarModels();
        this.setupDateInput();
        this.setupEventListeners();
        this.checkURLParams();
    }

    async populateCarModels() {
        try {
            const cars = await CarDataManager.loadCars();
            const availableCars = cars.filter(car => car.availability);
            
            if (this.carModelSelect) {
                this.carModelSelect.innerHTML = '<option value="">Selectează modelul...</option>' +
                    availableCars.map(car => `
                        <option value="${car.brand} ${car.model}">
                            ${car.brand} ${car.model} ${car.year} - ${CarDataManager.formatPrice(car.price)}
                        </option>
                    `).join('');
            }
        } catch (error) {
            console.error('Error loading cars for contact form:', error);
        }
    }

    setupDateInput() {
        if (this.testDateInput) {
            // Set minimum date to tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            this.testDateInput.min = tomorrow.toISOString().split('T')[0];
            
            // Set maximum date to 3 months from now
            const maxDate = new Date();
            maxDate.setMonth(maxDate.getMonth() + 3);
            this.testDateInput.max = maxDate.toISOString().split('T')[0];
        }
    }

    setupEventListeners() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }
        
        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => this.hideSuccessModal());
        }
        
        // Real-time validation
        const inputs = this.form?.querySelectorAll('input, select, textarea');
        inputs?.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });
        
        // Modal close on outside click
        if (this.successModal) {
            this.successModal.addEventListener('click', (e) => {
                if (e.target === this.successModal) {
                    this.hideSuccessModal();
                }
            });
        }
    }

    checkURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const model = urlParams.get('model');
        
        if (model && this.carModelSelect) {
            // Try to select the model from URL
            const option = Array.from(this.carModelSelect.options).find(opt => 
                opt.value.includes(model)
            );
            if (option) {
                this.carModelSelect.value = option.value;
            }
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            toastManager.show('Te rog să corectezi erorile din formular', 'error');
            return;
        }
        
        this.showLoading(true);
        
        try {
            // Simulate form submission
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Save reservation to localStorage (for demo purposes)
            const formData = this.getFormData();
            this.saveReservation(formData);
            
            this.showSuccessModal();
            this.resetForm();
            
        } catch (error) {
            console.error('Error submitting form:', error);
            toastManager.show('Eroare la trimiterea formularului. Încearcă din nou.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    validateForm() {
        const inputs = this.form.querySelectorAll('input[required], select[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Clear previous error
        this.clearError(field);
        
        // Required field validation
        if (field.hasAttribute('required') && !value) {
            errorMessage = 'Acest câmp este obligatoriu';
            isValid = false;
        }
        
        // Email validation
        else if (field.type === 'email' && value && !Utils.validateEmail(value)) {
            errorMessage = 'Format email invalid';
            isValid = false;
        }
        
        // Phone validation
        else if (field.type === 'tel' && value && !Utils.validatePhone(value)) {
            errorMessage = 'Format telefon invalid';
            isValid = false;
        }
        
        // Date validation
        else if (field.type === 'date' && value) {
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate <= today) {
                errorMessage = 'Data trebuie să fie în viitor';
                isValid = false;
            }
            
            // Check if it's a weekend
            const dayOfWeek = selectedDate.getDay();
            if (dayOfWeek === 0) { // Sunday
                errorMessage = 'Showroom-ul este închis duminica';
                isValid = false;
            }
        }
        
        // Name validation
        else if (field.name === 'name' && value && value.length < 2) {
            errorMessage = 'Numele trebuie să aibă cel puțin 2 caractere';
            isValid = false;
        }
        
        if (!isValid) {
            this.showError(field, errorMessage);
        }
        
        return isValid;
    }

    showError(field, message) {
        field.classList.add('border-red-500', 'focus:border-red-500', 'focus:ring-red-500');
        field.classList.remove('border-gray-300', 'dark:border-gray-600');
        
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.remove('hidden');
        }
    }

    clearError(field) {
        field.classList.remove('border-red-500', 'focus:border-red-500', 'focus:ring-red-500');
        field.classList.add('border-gray-300', 'dark:border-gray-600');
        
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.classList.add('hidden');
        }
    }

    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        data.timestamp = new Date().toISOString();
        data.id = Utils.generateId();
        
        return data;
    }

    saveReservation(data) {
        try {
            const reservations = JSON.parse(localStorage.getItem('test_drive_reservations') || '[]');
            reservations.push(data);
            localStorage.setItem('test_drive_reservations', JSON.stringify(reservations));
        } catch (error) {
            console.error('Error saving reservation:', error);
        }
    }

    showLoading(show) {
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const submitText = submitBtn.querySelector('.submit-text');
        const loadingText = submitBtn.querySelector('.loading-text');
        
        if (show) {
            submitText.classList.add('hidden');
            loadingText.classList.remove('hidden');
            submitBtn.disabled = true;
        } else {
            submitText.classList.remove('hidden');
            loadingText.classList.add('hidden');
            submitBtn.disabled = false;
        }
    }

    showSuccessModal() {
        if (this.successModal) {
            this.successModal.classList.remove('hidden');
            this.successModal.classList.add('flex');
            
            // Animate modal
            const modalContent = this.successModal.querySelector('div > div');
            if (modalContent) {
                modalContent.classList.remove('scale-95');
                modalContent.classList.add('scale-100');
            }
        }
    }

    hideSuccessModal() {
        if (this.successModal) {
            const modalContent = this.successModal.querySelector('div > div');
            if (modalContent) {
                modalContent.classList.remove('scale-100');
                modalContent.classList.add('scale-95');
            }
            
            setTimeout(() => {
                this.successModal.classList.add('hidden');
                this.successModal.classList.remove('flex');
            }, 150);
        }
    }

    resetForm() {
        if (this.form) {
            this.form.reset();
            
            // Clear all errors
            const fields = this.form.querySelectorAll('input, select, textarea');
            fields.forEach(field => this.clearError(field));
        }
    }
}

// Initialize contact page
document.addEventListener('DOMContentLoaded', () => {
    window.contactPage = new ContactPage();
});