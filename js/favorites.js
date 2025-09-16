// Favorites page functionality
class FavoritesPage {
    constructor() {
        this.favorites = [];
        
        // DOM elements
        this.favoritesContainer = document.getElementById('favorites-container');
        this.actionBar = document.getElementById('action-bar');
        this.favoritesCount = document.getElementById('favorites-count');
        this.exportJsonBtn = document.getElementById('export-json');
        this.exportCsvBtn = document.getElementById('export-csv');
        this.clearAllBtn = document.getElementById('clear-all-favorites');
        this.emptyState = document.getElementById('empty-state');
        
        // Modal elements
        this.confirmationModal = document.getElementById('confirmation-modal');
        this.confirmationMessage = document.getElementById('confirmation-message');
        this.confirmDeleteBtn = document.getElementById('confirm-delete');
        this.cancelDeleteBtn = document.getElementById('cancel-delete');
        
        this.init();
    }

    init() {
        this.loadFavorites();
        this.setupEventListeners();
        this.updateDisplay();
    }

    loadFavorites() {
        this.favorites = FavoritesManager.getAll();
    }

    setupEventListeners() {
        // Export buttons
        if (this.exportJsonBtn) {
            this.exportJsonBtn.addEventListener('click', () => this.exportToJSON());
        }
        
        if (this.exportCsvBtn) {
            this.exportCsvBtn.addEventListener('click', () => this.exportToCSV());
        }
        
        // Clear all button
        if (this.clearAllBtn) {
            this.clearAllBtn.addEventListener('click', () => this.showConfirmationModal('clear-all'));
        }
        
        // Modal event listeners
        if (this.confirmDeleteBtn) {
            this.confirmDeleteBtn.addEventListener('click', () => this.confirmAction());
        }
        
        if (this.cancelDeleteBtn) {
            this.cancelDeleteBtn.addEventListener('click', () => this.hideConfirmationModal());
        }
        
        // Close modal on outside click
        if (this.confirmationModal) {
            this.confirmationModal.addEventListener('click', (e) => {
                if (e.target === this.confirmationModal) {
                    this.hideConfirmationModal();
                }
            });
        }
    }

    updateDisplay() {
        this.updateFavoritesCount();
        
        if (this.favorites.length === 0) {
            this.showEmptyState();
        } else {
            this.showFavorites();
        }
    }

    updateFavoritesCount() {
        if (this.favoritesCount) {
            this.favoritesCount.textContent = this.favorites.length;
        }
    }

    showEmptyState() {
        if (this.actionBar) this.actionBar.classList.add('hidden');
        if (this.favoritesContainer) this.favoritesContainer.classList.add('hidden');
        if (this.emptyState) this.emptyState.classList.remove('hidden');
    }

    showFavorites() {
        if (this.actionBar) this.actionBar.classList.remove('hidden');
        if (this.favoritesContainer) this.favoritesContainer.classList.remove('hidden');
        if (this.emptyState) this.emptyState.classList.add('hidden');
        
        this.renderFavorites();
    }

    renderFavorites() {
        if (!this.favoritesContainer) return;
        
        this.favoritesContainer.innerHTML = this.favorites.map((car, index) => `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden card-hover-effect transition-colors duration-300" 
                 style="animation: fade-in-up 0.6s ease-out ${index * 0.1}s both;">
                <div class="relative">
                    <img src="${car.image}" alt="${car.brand} ${car.model}" 
                         class="w-full h-48 object-cover">
                    
                    <div class="absolute top-3 right-3 flex space-x-2">
                        <button class="remove-favorite-btn bg-white/90 hover:bg-white text-red-500 p-2 rounded-full transition-all duration-300 shadow-lg" 
                                data-car-id="${car.id}" title="Elimină din favorite">
                            <i class="fas fa-heart-broken"></i>
                        </button>
                        <button class="compare-btn bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full transition-all duration-300 shadow-lg ${CompareManager.isCompared(car.id) ? 'text-blue-500' : ''}" 
                                data-car-id="${car.id}" title="Adaugă la comparare">
                            <i class="fas fa-balance-scale"></i>
                        </button>
                    </div>
                    
                    ${car.top_pick ? '<div class="absolute top-3 left-3"><span class="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-semibold"><i class="fas fa-star mr-1"></i>Top</span></div>' : ''}
                </div>
                
                <div class="p-5">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h3 class="text-lg font-bold text-gray-900 dark:text-white">
                                ${car.brand} ${car.model}
                            </h3>
                            <p class="text-gray-600 dark:text-gray-400 text-sm">${car.year} • ${car.color}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-xl font-bold text-blue-600 dark:text-blue-400">
                                ${CarDataManager.formatPrice(car.price)}
                            </p>
                            ${car.rating ? `<div class="flex items-center text-yellow-500 mt-1 justify-end">
                                <i class="fas fa-star mr-1 text-xs"></i>
                                <span class="text-xs text-gray-600 dark:text-gray-400">${car.rating}</span>
                            </div>` : ''}
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400 mb-4">
                        <div class="flex items-center">
                            <i class="fas fa-cog mr-1 text-gray-400"></i>
                            ${car.engine}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-tachometer-alt mr-1 text-gray-400"></i>
                            ${car.power}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-gas-pump mr-1 text-gray-400"></i>
                            ${CarDataManager.formatConsumption(car.consumption)}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-users mr-1 text-gray-400"></i>
                            ${car.seats} locuri
                        </div>
                    </div>
                    
                    <p class="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        ${car.description || 'Vehicul premium cu dotări complete.'}
                    </p>
                    
                    <div class="flex space-x-2">
                        <a href="details.html?id=${car.id}" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors duration-300">
                            Vezi Detalii
                        </a>
                        <a href="contact.html?model=${encodeURIComponent(car.brand + ' ' + car.model)}" 
                           class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors duration-300">
                            Test Drive
                        </a>
                    </div>
                </div>
            </div>
        `).join('');

        // Add event listeners
        this.addCardEventListeners();
    }

    addCardEventListeners() {
        // Remove favorite buttons
        document.querySelectorAll('.remove-favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const carId = parseInt(btn.dataset.carId);
                this.showConfirmationModal('remove-single', carId);
            });
        });

        // Compare buttons
        document.querySelectorAll('.compare-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const carId = parseInt(btn.dataset.carId);
                const car = this.favorites.find(c => c.id === carId);
                
                if (CompareManager.isCompared(carId)) {
                    CompareManager.remove(carId);
                    btn.classList.remove('text-blue-500');
                    toastManager.show(`${car.brand} ${car.model} eliminată din comparare`, 'info');
                } else {
                    if (CompareManager.add(car)) {
                        btn.classList.add('text-blue-500');
                        toastManager.show(`${car.brand} ${car.model} adăugată pentru comparare`, 'success');
                    } else {
                        toastManager.show('Poți compara maximum 3 mașini', 'warning');
                    }
                }
            });
        });
    }

    exportToJSON() {
        const filename = `favorite-cars-${new Date().toISOString().split('T')[0]}.json`;
        Utils.exportToJSON(this.favorites, filename);
        toastManager.show('Lista de favorite exportată în JSON', 'success');
    }

    exportToCSV() {
        const csvData = this.favorites.map(car => ({
            Marca: car.brand,
            Model: car.model,
            An: car.year,
            Preț: car.price,
            Motor: car.engine,
            Putere: car.power,
            Consum: car.consumption,
            Transmisie: car.transmission,
            Culoare: car.color,
            Tip: car.body_type,
            Locuri: car.seats,
            Rating: car.rating || 'N/A'
        }));
        
        const filename = `favorite-cars-${new Date().toISOString().split('T')[0]}.csv`;
        Utils.exportToCSV(csvData, filename);
        toastManager.show('Lista de favorite exportată în CSV', 'success');
    }

    showConfirmationModal(action, carId = null) {
        if (!this.confirmationModal) return;
        
        this.currentAction = { type: action, carId };
        
        let message = '';
        if (action === 'clear-all') {
            message = 'Ești sigur că vrei să ștergi toate mașinile din lista de favorite?';
        } else if (action === 'remove-single') {
            const car = this.favorites.find(c => c.id === carId);
            message = `Ești sigur că vrei să ștergi "${car.brand} ${car.model}" din favorite?`;
        }
        
        if (this.confirmationMessage) {
            this.confirmationMessage.textContent = message;
        }
        
        this.confirmationModal.classList.remove('hidden');
        this.confirmationModal.classList.add('flex');
        
        // Animate modal
        const modalContent = this.confirmationModal.querySelector('div > div');
        if (modalContent) {
            modalContent.classList.remove('scale-95');
            modalContent.classList.add('scale-100');
        }
    }

    hideConfirmationModal() {
        if (!this.confirmationModal) return;
        
        const modalContent = this.confirmationModal.querySelector('div > div');
        if (modalContent) {
            modalContent.classList.remove('scale-100');
            modalContent.classList.add('scale-95');
        }
        
        setTimeout(() => {
            this.confirmationModal.classList.add('hidden');
            this.confirmationModal.classList.remove('flex');
        }, 150);
    }

    confirmAction() {
        if (!this.currentAction) return;
        
        if (this.currentAction.type === 'clear-all') {
            FavoritesManager.clear();
            this.favorites = [];
            toastManager.show('Toate mașinile au fost eliminate din favorite', 'success');
        } else if (this.currentAction.type === 'remove-single') {
            const car = this.favorites.find(c => c.id === this.currentAction.carId);
            FavoritesManager.remove(this.currentAction.carId);
            this.favorites = this.favorites.filter(c => c.id !== this.currentAction.carId);
            toastManager.show(`${car.brand} ${car.model} eliminată din favorite`, 'success');
        }
        
        this.hideConfirmationModal();
        this.updateDisplay();
        this.currentAction = null;
    }
}

// Initialize favorites page
document.addEventListener('DOMContentLoaded', () => {
    window.favoritesPage = new FavoritesPage();
});