// Home page functionality
class HomePage {
    constructor() {
        this.topCarsContainer = document.getElementById('top-cars');
        this.loadingProgress = document.querySelector('#loading-progress .bg-gradient-to-r');
        this.init();
    }

    async init() {
        if (this.topCarsContainer) {
            await this.loadTopCars();
        }
    }

    async loadTopCars() {
        try {
            this.showLoadingProgress(0);
            
            const cars = await CarDataManager.loadCars();
            
            // Simulate loading progress
            for (let i = 0; i <= 100; i += 20) {
                this.showLoadingProgress(i);
                await new Promise(resolve => setTimeout(resolve, 200));
            }

            // Get top 3 cars (marked as top_pick or highest rated)
            const topCars = cars
                .filter(car => car.top_pick)
                .slice(0, 3);

            this.renderTopCars(topCars);
            this.hideLoadingProgress();
            
        } catch (error) {
            console.error('Error loading top cars:', error);
            this.showError();
        }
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

    renderTopCars(cars) {
        if (!this.topCarsContainer) return;

        this.topCarsContainer.innerHTML = cars.map((car, index) => `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden card-hover-effect transition-colors duration-300" style="animation-delay: ${index * 0.2}s">
                <div class="relative">
                    <img src="${car.image}" alt="${car.brand} ${car.model}" 
                         class="w-full h-64 object-cover">
                    <div class="absolute top-4 left-4">
                        <span class="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                            <i class="fas fa-star mr-1"></i>Top Pick
                        </span>
                    </div>
                    <div class="absolute top-4 right-4 flex space-x-2">
                        <button class="favorite-btn bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full transition-all duration-300 ${FavoritesManager.isFavorite(car.id) ? 'text-red-500' : ''}" 
                                data-car-id="${car.id}">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="compare-btn bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full transition-all duration-300 ${CompareManager.isCompared(car.id) ? 'text-blue-500' : ''}" 
                                data-car-id="${car.id}">
                            <i class="fas fa-balance-scale"></i>
                        </button>
                    </div>
                </div>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-gray-900 dark:text-white">
                                ${car.brand} ${car.model}
                            </h3>
                            <p class="text-gray-600 dark:text-gray-400">${car.year}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                ${CarDataManager.formatPrice(car.price)}
                            </p>
                            <div class="flex items-center text-yellow-500 mt-1">
                                <i class="fas fa-star mr-1"></i>
                                <span class="text-sm text-gray-600 dark:text-gray-400">${car.rating}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <div class="flex items-center">
                            <i class="fas fa-cog mr-2 text-gray-400"></i>
                            ${car.engine}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-tachometer-alt mr-2 text-gray-400"></i>
                            ${car.power}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-gas-pump mr-2 text-gray-400"></i>
                            ${CarDataManager.formatConsumption(car.consumption)}
                        </div>
                        <div class="flex items-center">
                            <i class="fas fa-users mr-2 text-gray-400"></i>
                            ${car.seats} locuri
                        </div>
                    </div>

                    <p class="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        ${car.description}
                    </p>

                    <div class="flex space-x-3">
                        <a href="details.html?id=${car.id}" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-center font-semibold transition-colors duration-300">
                            Vezi Detalii
                        </a>
                        <a href="contact.html?model=${encodeURIComponent(car.brand + ' ' + car.model)}" 
                           class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-semibold transition-colors duration-300">
                            Test Drive
                        </a>
                    </div>
                </div>
            </div>
        `).join('');

        // Add event listeners for favorite and compare buttons
        this.addCardEventListeners();
    }

    addCardEventListeners() {
        // Favorite buttons
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const carId = parseInt(btn.dataset.carId);
                
                try {
                    const cars = await CarDataManager.loadCars();
                    const car = cars.find(c => c.id === carId);
                    
                    if (FavoritesManager.isFavorite(carId)) {
                        FavoritesManager.remove(carId);
                        btn.classList.remove('text-red-500');
                        toastManager.show(`${car.brand} ${car.model} eliminată din favorite`, 'info');
                    } else {
                        FavoritesManager.add(car);
                        btn.classList.add('text-red-500');
                        toastManager.show(`${car.brand} ${car.model} adăugată la favorite`, 'success');
                    }
                } catch (error) {
                    toastManager.show('Eroare la actualizarea favoritelor', 'error');
                }
            });
        });

        // Compare buttons
        document.querySelectorAll('.compare-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const carId = parseInt(btn.dataset.carId);
                
                try {
                    const cars = await CarDataManager.loadCars();
                    const car = cars.find(c => c.id === carId);
                    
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
                } catch (error) {
                    toastManager.show('Eroare la actualizarea comparării', 'error');
                }
            });
        });
    }

    showError() {
        if (this.topCarsContainer) {
            this.topCarsContainer.innerHTML = `
                <div class="col-span-full text-center py-16">
                    <i class="fas fa-exclamation-triangle text-6xl text-red-400 mb-4"></i>
                    <h3 class="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        Eroare la încărcarea mașinilor
                    </h3>
                    <p class="text-gray-500 dark:text-gray-500">
                        Te rog să încerci din nou mai târziu
                    </p>
                </div>
            `;
        }
    }
}

// Initialize home page
document.addEventListener('DOMContentLoaded', () => {
    window.homePage = new HomePage();
});