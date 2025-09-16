// Catalog page functionality
class CatalogPage {
    constructor() {
        this.cars = [];
        this.filteredCars = [];
        this.currentSort = 'name-asc';
        
        // DOM elements
        this.carsContainer = document.getElementById('cars-container');
        this.loadingProgress = document.querySelector('#loading-progress .bg-gradient-to-r');
        this.resultsCount = document.getElementById('results-count');
        this.noResults = document.getElementById('no-results');
        
        // Filter elements
        this.searchInput = document.getElementById('search-input');
        this.priceFilter = document.getElementById('price-filter');
        this.yearFilter = document.getElementById('year-filter');
        this.engineFilter = document.getElementById('engine-filter');
        this.sortSelect = document.getElementById('sort-select');
        this.clearFiltersBtn = document.getElementById('clear-filters');
        
        this.init();
    }

    async init() {
        await this.loadCars();
        this.setupEventListeners();
        this.applyFilters();
    }

    async loadCars() {
        try {
            this.showLoadingProgress(0);
            
            this.cars = await CarDataManager.loadCars();
            
            // Simulate loading progress
            for (let i = 0; i <= 100; i += 20) {
                this.showLoadingProgress(i);
                await new Promise(resolve => setTimeout(resolve, 150));
            }
            
            this.hideLoadingProgress();
            
        } catch (error) {
            console.error('Error loading cars:', error);
            this.showError();
        }
    }

    setupEventListeners() {
        // Search with debounce
        this.searchInput.addEventListener('input', 
            Utils.debounce(() => this.applyFilters(), 300)
        );
        
        // Filters
        this.priceFilter.addEventListener('change', () => this.applyFilters());
        this.yearFilter.addEventListener('change', () => this.applyFilters());
        this.engineFilter.addEventListener('change', () => this.applyFilters());
        
        // Sort
        this.sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.applyFilters();
        });
        
        // Clear filters
        this.clearFiltersBtn.addEventListener('click', () => this.clearAllFilters());
    }

    applyFilters() {
        let filtered = [...this.cars];
        
        // Search filter
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        if (searchTerm) {
            filtered = filtered.filter(car => 
                car.brand.toLowerCase().includes(searchTerm) ||
                car.model.toLowerCase().includes(searchTerm)
            );
        }
        
        // Price filter
        const priceRange = this.priceFilter.value;
        if (priceRange) {
            filtered = this.filterByPrice(filtered, priceRange);
        }
        
        // Year filter
        const year = this.yearFilter.value;
        if (year) {
            filtered = filtered.filter(car => car.year.toString() === year);
        }
        
        // Engine filter
        const engine = this.engineFilter.value;
        if (engine) {
            filtered = filtered.filter(car => car.engine === engine);
        }
        
        // Sort
        filtered = this.sortCars(filtered, this.currentSort);
        
        this.filteredCars = filtered;
        this.updateResultsCount();
        this.renderCars();
    }

    filterByPrice(cars, priceRange) {
        switch (priceRange) {
            case '0-20000':
                return cars.filter(car => car.price <= 20000);
            case '20000-40000':
                return cars.filter(car => car.price > 20000 && car.price <= 40000);
            case '40000-60000':
                return cars.filter(car => car.price > 40000 && car.price <= 60000);
            case '60000+':
                return cars.filter(car => car.price > 60000);
            default:
                return cars;
        }
    }

    sortCars(cars, sortType) {
        const [field, direction] = sortType.split('-');
        
        return cars.sort((a, b) => {
            let valueA, valueB;
            
            switch (field) {
                case 'name':
                    valueA = `${a.brand} ${a.model}`.toLowerCase();
                    valueB = `${b.brand} ${b.model}`.toLowerCase();
                    break;
                case 'price':
                    valueA = a.price;
                    valueB = b.price;
                    break;
                case 'year':
                    valueA = a.year;
                    valueB = b.year;
                    break;
                case 'consumption':
                    valueA = a.consumption;
                    valueB = b.consumption;
                    break;
                default:
                    return 0;
            }
            
            if (direction === 'asc') {
                return valueA > valueB ? 1 : -1;
            } else {
                return valueA < valueB ? 1 : -1;
            }
        });
    }

    clearAllFilters() {
        this.searchInput.value = '';
        this.priceFilter.value = '';
        this.yearFilter.value = '';
        this.engineFilter.value = '';
        this.sortSelect.value = 'name-asc';
        this.currentSort = 'name-asc';
        this.applyFilters();
        toastManager.show('Filtrele au fost resetate', 'info');
    }

    updateResultsCount() {
        const count = this.filteredCars.length;
        this.resultsCount.textContent = `${count} rezultate`;
    }

    renderCars() {
        if (this.filteredCars.length === 0) {
            this.carsContainer.classList.add('hidden');
            this.noResults.classList.remove('hidden');
            return;
        }
        
        this.carsContainer.classList.remove('hidden');
        this.noResults.classList.add('hidden');
        
        this.carsContainer.innerHTML = this.filteredCars.map((car, index) => `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden card-hover-effect transition-colors duration-300" 
                 style="animation: fade-in-up 0.6s ease-out ${index * 0.1}s both;">
                <div class="relative">
                    <img src="${car.image}" alt="${car.brand} ${car.model}" 
                         class="w-full h-48 object-cover">
                    
                    ${!car.availability ? '<div class="absolute inset-0 bg-black/50 flex items-center justify-center"><span class="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Indisponibil</span></div>' : ''}
                    
                    <div class="absolute top-3 right-3 flex space-x-2">
                        <button class="favorite-btn bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full transition-all duration-300 shadow-lg ${FavoritesManager.isFavorite(car.id) ? 'text-red-500' : ''}" 
                                data-car-id="${car.id}" ${!car.availability ? 'disabled' : ''}>
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="compare-btn bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full transition-all duration-300 shadow-lg ${CompareManager.isCompared(car.id) ? 'text-blue-500' : ''}" 
                                data-car-id="${car.id}" ${!car.availability ? 'disabled' : ''}>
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
                    
                    <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400 mb-3">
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
                    
                    <div class="flex space-x-2">
                        <a href="${car.availability ? 'details.html?id=' + car.id : '#'}" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors duration-300 ${!car.availability ? 'pointer-events-none opacity-50' : ''}">
                            ${car.availability ? 'Vezi Detalii' : 'Indisponibil'}
                        </a>
                        <a href="contact.html?model=${encodeURIComponent(car.brand + ' ' + car.model)}" 
                           class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors duration-300 ${!car.availability ? 'pointer-events-none bg-gray-400' : ''}">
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
        // Favorite buttons
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                if (btn.disabled) return;
                
                const carId = parseInt(btn.dataset.carId);
                const car = this.cars.find(c => c.id === carId);
                
                if (FavoritesManager.isFavorite(carId)) {
                    FavoritesManager.remove(carId);
                    btn.classList.remove('text-red-500');
                    toastManager.show(`${car.brand} ${car.model} eliminată din favorite`, 'info');
                } else {
                    FavoritesManager.add(car);
                    btn.classList.add('text-red-500');
                    toastManager.show(`${car.brand} ${car.model} adăugată la favorite`, 'success');
                }
            });
        });

        // Compare buttons
        document.querySelectorAll('.compare-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                if (btn.disabled) return;
                
                const carId = parseInt(btn.dataset.carId);
                const car = this.cars.find(c => c.id === carId);
                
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

    showLoadingProgress(percentage) {
        if (this.loadingProgress) {
            this.loadingProgress.style.width = `${percentage}%`;
        }
    }

    hideLoadingProgress() {
        const progressContainer = document.getElementById('loading-progress');
        if (progressContainer) {
            progressContainer.style.display = 'none';
        }
    }

    showError() {
        if (this.carsContainer) {
            this.carsContainer.innerHTML = `
                <div class="col-span-full text-center py-16">
                    <i class="fas fa-exclamation-triangle text-6xl text-red-400 mb-4"></i>
                    <h3 class="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        Eroare la încărcarea cataloului
                    </h3>
                    <p class="text-gray-500 dark:text-gray-500">
                        Te rog să încerci din nou mai târziu
                    </p>
                </div>
            `;
        }
    }
}

// Initialize catalog page
document.addEventListener('DOMContentLoaded', () => {
    window.catalogPage = new CatalogPage();
});