document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.btn');
    const container = document.querySelector('.container');

    // Button click animation
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = '';
            alert('Welcome to the premium experience!');
        }, 150);
    });

    // Subtle parallax effect for the container
    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth / 2 - e.pageX) / 50;
        const y = (window.innerHeight / 2 - e.pageY) / 50;
        
        container.style.transform = `translate(${x}px, ${y}px)`;
    });
});
