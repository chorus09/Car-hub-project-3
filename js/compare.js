// Compare page functionality
class ComparePage {
    constructor() {
        this.cars = [];
        this.comparedCars = [];
        
        // DOM elements
        this.carSelector = document.getElementById('car-selector');
        this.addToCompareBtn = document.getElementById('add-to-compare');
        this.selectedCarsContainer = document.getElementById('selected-cars');
        this.selectedCountSpan = document.getElementById('selected-count');
        this.clearComparisonBtn = document.getElementById('clear-comparison');
        this.comparisonSection = document.getElementById('comparison-section');
        this.comparisonTable = document.getElementById('comparison-table');
        this.comparisonBody = document.getElementById('comparison-body');
        this.emptyState = document.getElementById('empty-state');
        
        this.init();
    }

    async init() {
        await this.loadCars();
        this.loadComparedCars();
        this.populateCarSelector();
        this.setupEventListeners();
        this.updateDisplay();
    }

    async loadCars() {
        try {
            this.cars = await CarDataManager.loadCars();
        } catch (error) {
            console.error('Error loading cars:', error);
            toastManager.show('Eroare la încărcarea mașinilor', 'error');
        }
    }

    loadComparedCars() {
        this.comparedCars = CompareManager.getAll();
    }

    populateCarSelector() {
        if (!this.carSelector) return;
        
        this.carSelector.innerHTML = '<option value="">Selectează o mașină...</option>' +
            this.cars
                .filter(car => car.availability && !this.comparedCars.find(c => c.id === car.id))
                .map(car => `
                    <option value="${car.id}">
                        ${car.brand} ${car.model} ${car.year} - ${CarDataManager.formatPrice(car.price)}
                    </option>
                `).join('');
    }

    setupEventListeners() {
        if (this.addToCompareBtn) {
            this.addToCompareBtn.addEventListener('click', () => this.addCarToComparison());
        }
        
        if (this.clearComparisonBtn) {
            this.clearComparisonBtn.addEventListener('click', () => this.clearAllComparison());
        }
        
        if (this.carSelector) {
            this.carSelector.addEventListener('change', () => this.updateAddButton());
        }
    }

    updateAddButton() {
        const selectedCarId = this.carSelector.value;
        const canAdd = selectedCarId && this.comparedCars.length < 3;
        
        if (this.addToCompareBtn) {
            this.addToCompareBtn.disabled = !canAdd;
            this.addToCompareBtn.classList.toggle('opacity-50', !canAdd);
            this.addToCompareBtn.classList.toggle('cursor-not-allowed', !canAdd);
        }
    }

    addCarToComparison() {
        const selectedCarId = parseInt(this.carSelector.value);
        if (!selectedCarId || this.comparedCars.length >= 3) return;
        
        const car = this.cars.find(c => c.id === selectedCarId);
        if (!car) return;
        
        if (CompareManager.add(car)) {
            this.comparedCars.push(car);
            this.populateCarSelector(); // Refresh selector
            this.updateDisplay();
            toastManager.show(`${car.brand} ${car.model} adăugată pentru comparare`, 'success');
        }
    }

    removeCarFromComparison(carId) {
        if (CompareManager.remove(carId)) {
            this.comparedCars = this.comparedCars.filter(car => car.id !== carId);
            this.populateCarSelector(); // Refresh selector
            this.updateDisplay();
            
            const car = this.cars.find(c => c.id === carId);
            toastManager.show(`${car.brand} ${car.model} eliminată din comparare`, 'info');
        }
    }

    clearAllComparison() {
        CompareManager.clear();
        this.comparedCars = [];
        this.populateCarSelector();
        this.updateDisplay();
        toastManager.show('Toate mașinile au fost eliminate din comparare', 'info');
    }

    updateDisplay() {
        this.updateSelectedCount();
        this.renderSelectedCars();
        this.updateAddButton();
        
        if (this.comparedCars.length >= 2) {
            this.showComparison();
        } else {
            this.hideComparison();
        }
    }

    updateSelectedCount() {
        if (this.selectedCountSpan) {
            this.selectedCountSpan.textContent = this.comparedCars.length;
        }
    }

    renderSelectedCars() {
        if (!this.selectedCarsContainer) return;
        
        if (this.comparedCars.length === 0) {
            this.selectedCarsContainer.innerHTML = `
                <div class="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                    <i class="fas fa-plus-circle text-4xl mb-2"></i>
                    <p>Selectează mașini pentru comparare</p>
                </div>
            `;
            return;
        }
        
        this.selectedCarsContainer.innerHTML = this.comparedCars.map(car => `
            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 relative transition-colors duration-300">
                <button class="absolute top-2 right-2 text-red-500 hover:text-red-700 transition-colors" 
                        onclick="window.comparePage.removeCarFromComparison(${car.id})">
                    <i class="fas fa-times"></i>
                </button>
                <img src="${car.image}" alt="${car.brand} ${car.model}" 
                     class="w-full h-24 object-cover rounded-lg mb-3">
                <h4 class="font-semibold text-gray-900 dark:text-white text-sm">
                    ${car.brand} ${car.model}
                </h4>
                <p class="text-gray-600 dark:text-gray-400 text-xs">
                    ${car.year} • ${CarDataManager.formatPrice(car.price)}
                </p>
            </div>
        `).join('') + 
        // Add empty slots
        Array(3 - this.comparedCars.length).fill(0).map(() => `
            <div class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 flex items-center justify-center h-32 transition-colors duration-300">
                <div class="text-center text-gray-400">
                    <i class="fas fa-plus text-2xl mb-2"></i>
                    <p class="text-sm">Slot liber</p>
                </div>
            </div>
        `).join('');
    }

    showComparison() {
        if (this.comparisonSection && this.emptyState) {
            this.comparisonSection.classList.remove('hidden');
            this.emptyState.classList.add('hidden');
            this.renderComparisonTable();
        }
    }

    hideComparison() {
        if (this.comparisonSection && this.emptyState) {
            this.comparisonSection.classList.add('hidden');
            this.emptyState.classList.remove('hidden');
        }
    }

    renderComparisonTable() {
        if (!this.comparisonTable || this.comparedCars.length < 2) return;
        
        // Update table header
        const thead = this.comparisonTable.querySelector('thead tr');
        thead.innerHTML = '<th class="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Specificații</th>' +
            this.comparedCars.map(car => `
                <th class="px-6 py-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                    <div class="text-center">
                        <img src="${car.image}" alt="${car.brand} ${car.model}" 
                             class="w-20 h-16 object-cover rounded-lg mx-auto mb-2">
                        <div class="font-bold">${car.brand} ${car.model}</div>
                        <div class="text-xs text-gray-600 dark:text-gray-400">${car.year}</div>
                    </div>
                </th>
            `).join('');
        
        // Comparison data
        const comparisonData = [
            {
                label: 'Preț',
                key: 'price',
                format: (value) => CarDataManager.formatPrice(value),
                comparison: 'lower-better'
            },
            {
                label: 'Motor',
                key: 'engine',
                format: (value) => value
            },
            {
                label: 'Putere',
                key: 'power',
                format: (value) => value,
                comparison: 'higher-better'
            },
            {
                label: 'Consum',
                key: 'consumption',
                format: (value) => CarDataManager.formatConsumption(value),
                comparison: 'lower-better'
            },
            {
                label: 'Transmisie',
                key: 'transmission',
                format: (value) => value
            },
            {
                label: 'Tip caroserie',
                key: 'body_type',
                format: (value) => value
            },
            {
                label: 'Număr locuri',
                key: 'seats',
                format: (value) => value + ' locuri',
                comparison: 'higher-better'
            },
            {
                label: 'Culoare',
                key: 'color',
                format: (value) => value
            },
            {
                label: 'Rating',
                key: 'rating',
                format: (value) => value ? `★ ${value}` : 'N/A',
                comparison: 'higher-better'
            }
        ];
        
        // Render table body
        this.comparisonBody.innerHTML = comparisonData.map(spec => {
            const values = this.comparedCars.map(car => car[spec.key]);
            const bestValueIndices = this.getBestValueIndices(values, spec.comparison);
            
            return `
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        ${spec.label}
                    </td>
                    ${this.comparedCars.map((car, index) => {
                        const value = car[spec.key];
                        const isBest = bestValueIndices.includes(index);
                        const displayValue = spec.format ? spec.format(value) : value;
                        
                        return `
                            <td class="px-6 py-4 text-center text-gray-700 dark:text-gray-300 ${isBest ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 font-semibold' : ''}">
                                ${displayValue}
                                ${isBest && spec.comparison ? '<i class="fas fa-crown ml-1 text-yellow-500"></i>' : ''}
                            </td>
                        `;
                    }).join('')}
                </tr>
            `;
        }).join('');
    }

    getBestValueIndices(values, comparison) {
        if (!comparison || values.some(v => v === undefined || v === null)) return [];
        
        const numericValues = values.map(v => {
            if (typeof v === 'number') return v;
            if (typeof v === 'string') {
                const parsed = parseFloat(v);
                return !isNaN(parsed) ? parsed : null;
            }
            return null;
        }).filter(v => v !== null);
        
        if (numericValues.length === 0) return [];
        
        let bestValue;
        if (comparison === 'higher-better') {
            bestValue = Math.max(...numericValues);
        } else if (comparison === 'lower-better') {
            bestValue = Math.min(...numericValues);
        } else {
            return [];
        }
        
        return values.map((value, index) => {
            const numValue = typeof value === 'number' ? value : parseFloat(value);
            return !isNaN(numValue) && numValue === bestValue ? index : null;
        }).filter(index => index !== null);
    }
}

// Initialize compare page
document.addEventListener('DOMContentLoaded', () => {
    window.comparePage = new ComparePage();
});