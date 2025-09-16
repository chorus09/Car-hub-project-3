// Details page functionality
class DetailsPage {
    constructor() {
        this.container = document.getElementById('car-details');
        this.init();
    }

    async init() {
        if (!this.container) return;
        // Parse the car id from query string
        const params = new URLSearchParams(window.location.search);
        const id = parseInt(params.get('id'));
        if (!id) {
            this.container.innerHTML = `<p class="text-center text-gray-600 dark:text-gray-400">ID-ul mașinii nu este valid.</p>`;
            return;
        }

        try {
            const cars = await CarDataManager.loadCars();
            const car = cars.find(c => c.id === id);
            if (!car) {
                this.container.innerHTML = `<p class="text-center text-gray-600 dark:text-gray-400">Mașina nu a fost găsită.</p>`;
                return;
            }

            this.renderCarDetails(car);
        } catch (error) {
            console.error('Error loading car details:', error);
            this.container.innerHTML = `<p class="text-center text-gray-600 dark:text-gray-400">A apărut o eroare la încărcarea detaliilor.</p>`;
        }
    }

    renderCarDetails(car) {
        const isFav = FavoritesManager.isFavorite(car.id);
        const isComp = CompareManager.isCompared(car.id);

        this.container.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-colors duration-300">
                <div class="relative">
                    <img src="${car.image}" alt="${car.brand} ${car.model}" class="w-full h-96 object-cover">
                    <div class="absolute top-4 right-4 flex space-x-3">
                        <button id="favorite-btn" class="bg-white/90 hover:bg-white text-gray-700 p-3 rounded-full shadow-lg transition-all duration-300 ${isFav ? 'text-red-500' : ''}">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button id="compare-btn" class="bg-white/90 hover:bg-white text-gray-700 p-3 rounded-full shadow-lg transition-all duration-300 ${isComp ? 'text-blue-500' : ''}">
                            <i class="fas fa-balance-scale"></i>
                        </button>
                    </div>
                    ${!car.availability ? '<div class="absolute inset-0 bg-black/50 flex items-center justify-center"><span class="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Indisponibil</span></div>' : ''}
                </div>
                <div class="p-8">
                    <div class="flex flex-col md:flex-row md:justify-between md:items-start mb-6">
                        <div>
                            <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">${car.brand} ${car.model}</h2>
                            <p class="text-gray-600 dark:text-gray-400 mb-2">${car.year} • ${car.color}</p>
                            ${car.rating ? `<div class="flex items-center text-yellow-500 mb-2"><i class="fas fa-star mr-1"></i><span class="text-gray-600 dark:text-gray-400">${car.rating}</span></div>` : ''}
                        </div>
                        <div class="text-left md:text-right mt-4 md:mt-0">
                            <p class="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">${CarDataManager.formatPrice(car.price)}</p>
                            <a href="contact.html?model=${encodeURIComponent(car.brand + ' ' + car.model)}" class="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold transition-colors duration-300">
                                Programează Test Drive
                            </a>
                        </div>
                    </div>
                    <p class="text-gray-600 dark:text-gray-400 mb-6">${car.description || ''}</p>
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Caracteristici</h3>
                    <ul class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 mb-6 list-disc list-inside text-gray-600 dark:text-gray-400">
                        ${car.features.map(feat => `<li>${feat}</li>`).join('')}
                    </ul>
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Specificații</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600 dark:text-gray-400">
                        <div><strong>Motor:</strong> ${car.engine}</div>
                        <div><strong>Putere:</strong> ${car.power}</div>
                        <div><strong>Consum:</strong> ${CarDataManager.formatConsumption(car.consumption)}</div>
                        <div><strong>Transmisie:</strong> ${car.transmission}</div>
                        <div><strong>Capacitate rezervor:</strong> ${car.fuel_capacity} L</div>
                        <div><strong>Caroserie:</strong> ${car.body_type}</div>
                        <div><strong>Număr uși:</strong> ${car.doors}</div>
                        <div><strong>Număr locuri:</strong> ${car.seats}</div>
                    </div>
                    <div class="mt-8">
                        <a href="catalog.html" class="text-blue-600 dark:text-blue-400 hover:underline"><i class="fas fa-chevron-left mr-1"></i>Înapoi la Catalog</a>
                    </div>
                </div>
            </div>
        `;

        // Set up event listeners for the favourite and compare buttons
        const favBtn = document.getElementById('favorite-btn');
        const compBtn = document.getElementById('compare-btn');
        if (favBtn) {
            favBtn.addEventListener('click', () => {
                if (FavoritesManager.isFavorite(car.id)) {
                    FavoritesManager.remove(car.id);
                    favBtn.classList.remove('text-red-500');
                    toastManager.show(`${car.brand} ${car.model} eliminată din favorite`, 'info');
                } else {
                    FavoritesManager.add(car);
                    favBtn.classList.add('text-red-500');
                    toastManager.show(`${car.brand} ${car.model} adăugată la favorite`, 'success');
                }
            });
        }
        if (compBtn) {
            compBtn.addEventListener('click', () => {
                if (CompareManager.isCompared(car.id)) {
                    CompareManager.remove(car.id);
                    compBtn.classList.remove('text-blue-500');
                    toastManager.show(`${car.brand} ${car.model} eliminată din comparare`, 'info');
                } else {
                    if (CompareManager.add(car)) {
                        compBtn.classList.add('text-blue-500');
                        toastManager.show(`${car.brand} ${car.model} adăugată pentru comparare`, 'success');
                    } else {
                        toastManager.show('Poți compara maximum 3 mașini', 'warning');
                    }
                }
            });
        }
    }
}

// Initialize details page
document.addEventListener('DOMContentLoaded', () => {
    window.detailsPage = new DetailsPage();
});