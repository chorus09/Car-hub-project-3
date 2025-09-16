// Slideshow functionality
class Slideshow {
    constructor(selector) {
        this.container = document.querySelector(selector);
        this.slides = this.container?.querySelectorAll('.slide') || [];
        this.indicators = this.container?.parentElement?.querySelectorAll('.slide-indicator') || [];
        this.currentSlide = 0;
        this.autoPlayInterval = null;
        this.init();
    }

    init() {
        if (this.slides.length === 0) return;

        // Add click handlers to indicators
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Start autoplay
        this.startAutoPlay();

        // Pause on hover
        this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
        this.container.addEventListener('mouseleave', () => this.startAutoPlay());
    }

    goToSlide(index) {
        // Hide current slide
        this.slides[this.currentSlide].classList.remove('opacity-100');
        this.slides[this.currentSlide].classList.add('opacity-0');
        this.indicators[this.currentSlide].classList.remove('active');
        this.indicators[this.currentSlide].classList.add('bg-white/50');
        this.indicators[this.currentSlide].classList.remove('bg-white');

        // Show new slide
        this.currentSlide = index;
        this.slides[this.currentSlide].classList.remove('opacity-0');
        this.slides[this.currentSlide].classList.add('opacity-100');
        this.indicators[this.currentSlide].classList.add('active');
        this.indicators[this.currentSlide].classList.remove('bg-white/50');
        this.indicators[this.currentSlide].classList.add('bg-white');
    }

    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.slides.length;
        this.goToSlide(nextIndex);
    }

    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.nextSlide();
        }, 5000); // Change slide every 5 seconds
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
}

// Initialize slideshow when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.slideshow = new Slideshow('#slideshow');
});