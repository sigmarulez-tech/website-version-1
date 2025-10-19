document.addEventListener('DOMContentLoaded', function() {
    // Find the specific homestay element by its link
    const homestayElements = document.querySelectorAll('.col-lg-3.col-md-6.visit.mb-3');
    
    // Add click event listener to each matching element that links to homestay.html
    homestayElements.forEach(function(element) {
        // Check if this element contains a link to homestay.html
        const hasHomestayLink = element.querySelector('a[href="homestay.html"]');
        if (!hasHomestayLink) return; // Skip elements that don't link to homestay.html
        element.addEventListener('click', function(event) {
            // Prevent the default anchor behavior if the click was on the element or its children
            // but not directly on an anchor tag
            if (event.target.tagName.toLowerCase() !== 'a') {
                event.preventDefault();
                
                // Create a smooth transition effect
                document.body.style.opacity = '0.8';
                document.body.style.transition = 'opacity 0.3s ease';
                
                // Redirect to homestay.html after a short delay for transition effect
                setTimeout(function() {
                    window.location.href = 'homestay.html';
                }, 300);
            }
        });
        
        // Make the entire element look clickable with a pointer cursor
        element.style.cursor = 'pointer';
    });
});