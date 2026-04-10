document.addEventListener('DOMContentLoaded', async () => {
    await document.fonts.ready;
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const container = document.querySelector('.container');
    const btn = document.querySelector('.btn');

    // Status UI elements
    const dateEl = document.querySelector('#date-info .text');
    const timeEl = document.querySelector('#time-info .text');
    const locationEl = document.querySelector('#location-info .text');

    let particles = [];
    let mouse = {
        x: null,
        y: null,
        radius: 100
    };

    function resize() {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    class Particle {
        constructor(x, y) {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.baseX = x;
            this.baseY = y;
            this.size = 2;
            this.density = (Math.random() * 30) + 1;
            this.color = '#8b5cf6';
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
        }

        update() {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            let maxDistance = mouse.radius;
            let force = (maxDistance - distance) / maxDistance;
            let directionX = forceDirectionX * force * this.density;
            let directionY = forceDirectionY * force * this.density;

            if (distance < mouse.radius) {
                this.x -= directionX;
                this.y -= directionY;
            } else {
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 10;
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy / 10;
                }
            }
        }

        burst() {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 50 + 20;
            this.x += Math.cos(angle) * velocity;
            this.y += Math.sin(angle) * velocity;
        }
    }

    function init() {
        particles = [];
        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctx.fillStyle = 'white';
        ctx.font = 'bold 60px Outfit';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Hello World', width / 2, height / 2);

        const textCoordinates = ctx.getImageData(0, 0, canvas.width, canvas.height);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const gap = 4;
        for (let y = 0, y2 = textCoordinates.height; y < y2; y += gap) {
            for (let x = 0, x2 = textCoordinates.width; x < x2; x += gap) {
                if (textCoordinates.data[(y * 4 * textCoordinates.width) + (x * 4) + 3] > 128) {
                    let positionX = x / window.devicePixelRatio;
                    let positionY = y / window.devicePixelRatio;
                    particles.push(new Particle(positionX, positionY));
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].draw();
            particles[i].update();
        }
        requestAnimationFrame(animate);
    }

    // Status Bar Logic
    function updateDateTime() {
        const now = new Date();
        const dateOptions = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
        dateEl.textContent = now.toLocaleDateString(undefined, dateOptions);
        timeEl.textContent = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    async function initLocation() {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Reverse Geocoding using BigDataCloud's free API
                    const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                    const data = await response.json();
                    const city = data.city || data.locality || "Unknown City";
                    const country = data.countryName || "";
                    locationEl.textContent = `${city}${country ? ', ' + country : ''}`;
                } catch (err) {
                    locationEl.textContent = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
                }
            }, () => {
                locationEl.textContent = "Location Denied";
            });
        } else {
            locationEl.textContent = "Geolocation Unavail.";
        }
    }

    // Initialize
    resize();
    init();
    animate();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    initLocation();

    // Event Listeners
    window.addEventListener('resize', () => {
        resize();
        init();
    });

    window.addEventListener('mousemove', (event) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
    });

    window.addEventListener('mousedown', () => {
        particles.forEach(p => p.burst());
    });

    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth / 2 - e.pageX) / 60;
        const y = (window.innerHeight / 2 - e.pageY) / 60;
        container.style.transform = `translate(${x}px, ${y}px)`;
    });

    btn.addEventListener('click', (e) => {
        e.preventDefault();
        particles.forEach(p => p.burst());
        setTimeout(() => {
            alert('Welcome to the v3.0 interactive experience!');
        }, 500);
    });
});
