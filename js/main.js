$(function() {

	'use strict';
  
  // Main menu toggle functionality
  $('.site-menu-toggle').click(function(){
    var $this = $(this);
    if ( $('body').hasClass('menu-open') ) {
      closeMenu();
    } else {
      openMenu();
    }
  });
  
  // Close menu when clicking the close button
  $('.js-close-menu').click(function() {
    closeMenu();
  });
  
  // Close menu when clicking outside the menu
  $(document).on('click', function(e) {
    if ($('body').hasClass('menu-open') && !$(e.target).closest('.site-navbar').length && !$(e.target).closest('.site-menu-toggle').length) {
      closeMenu();
    }
  });
  
  // Close menu when pressing escape key
  $(document).keyup(function(e) {
    if (e.key === "Escape" && $('body').hasClass('menu-open')) {
      closeMenu();
    }
  });
  
  // Function to open menu
  function openMenu() {
    $('.site-menu-toggle').addClass('open');
    $('.js-site-navbar').addClass('menu-open').css('display', 'block');
    $('body').addClass('menu-open');
    
    // Add animation delay to each menu item
    $('.site-navbar nav .menu li').each(function(index) {
      $(this).css('--item-index', index);
    });
    
    // Show close button
    $('.js-close-menu').fadeIn(400);
  }
  
  // Function to close menu
  function closeMenu() {
    $('.site-menu-toggle').removeClass('open');
    $('body').removeClass('menu-open');
    
    // Delay hiding the navbar to allow for animation
    setTimeout(function() {
      $('.js-site-navbar').removeClass('menu-open').css('display', 'none');
    }, 500);
    
    // Hide close button
    $('.js-close-menu').fadeOut(200);
  }
  
  // Main menu functionality only

	
	$('nav .dropdown').hover(function(){
		var $this = $(this);
		$this.addClass('show');
		$this.find('> a').attr('aria-expanded', true);
		$this.find('.dropdown-menu').addClass('show');
	}, function(){
		var $this = $(this);
			$this.removeClass('show');
			$this.find('> a').attr('aria-expanded', false);
			$this.find('.dropdown-menu').removeClass('show');
	});



	$('#dropdown04').on('show.bs.dropdown', function () {
	  console.log('show');
	});

  // aos
  AOS.init({
    duration: 1000
  });

	// home slider
	$('.home-slider').owlCarousel({
    loop:true,
    autoplay: true,
    margin:10,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    nav:true,
    autoplayHoverPause: true,
    items: 1,
    autoheight: true,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:1,
        nav:false
      },
      1000:{
        items:1,
        nav:true
      }
    }
	});

	// owl carousel
	var majorCarousel = $('.js-carousel-1');
	majorCarousel.owlCarousel({
    loop:true,
    autoplay: true,
    stagePadding: 7,
    margin: 20,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    nav: true,
    autoplayHoverPause: true,
    items: 3,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:2,
        nav:false
      },
      1000:{
        items:3,
        nav:true,
        loop:false
      }
  	}
	});

	// owl carousel
	var major2Carousel = $('.js-carousel-2');
	major2Carousel.owlCarousel({
    loop:true,
    autoplay: true,
    stagePadding: 7,
    margin: 20,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    nav: true,
    autoplayHoverPause: true,
    items: 4,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:3,
        nav:false
      },
      1000:{
        items:4,
        nav:true,
        loop:false
      }
  	}
	});


	var contentWayPoint = function() {
		// Check if Intersection Observer is supported
		if ('IntersectionObserver' in window) {
			var observer = new IntersectionObserver(function(entries) {
				entries.forEach(function(entry) {
					if (entry.isIntersecting && !entry.target.classList.contains('element-animated')) {
						var el = $(entry.target);
						el.addClass('item-animate');
						
						setTimeout(function(){
							$('body .element-animate.item-animate').each(function(k){
								var el = $(this);
								setTimeout( function () {
									var effect = el.data('animate-effect');
									if ( effect === 'fadeIn') {
										el.addClass('fadeIn element-animated');
									} else if ( effect === 'fadeInLeft') {
										el.addClass('fadeInLeft element-animated');
									} else if ( effect === 'fadeInRight') {
										el.addClass('fadeInRight element-animated');
									} else {
										el.addClass('fadeInUp element-animated');
									}
									el.removeClass('item-animate');
								},  k * 100);
							});
						}, 100);
					}
				});
			}, {
				threshold: 0.05,
				rootMargin: '0px 0px -5% 0px'
			});
			
			// Observe all element-animate elements
			$('.element-animate').each(function() {
				observer.observe(this);
			});
		} else {
			// Fallback for older browsers
			$('.element-animate').each(function() {
				var el = $(this);
				if (!el.hasClass('element-animated')) {
					el.addClass('item-animate');
					setTimeout(function(){
						var effect = el.data('animate-effect');
						if ( effect === 'fadeIn') {
							el.addClass('fadeIn element-animated');
						} else if ( effect === 'fadeInLeft') {
							el.addClass('fadeInLeft element-animated');
						} else if ( effect === 'fadeInRight') {
							el.addClass('fadeInRight element-animated');
						} else {
							el.addClass('fadeInUp element-animated');
						}
						el.removeClass('item-animate');
					}, 100);
				}
			});
		}
	};
	contentWayPoint();

	// Parallax scrolling effect with performance optimization
	var ticking = false;
	
	function updateParallax() {
		var scroll = $(window).scrollTop();
		
		// Header shrinking effect
		if (scroll > 100) {
			$('.site-header').addClass('shrink');
		} else {
			$('.site-header').removeClass('shrink');
		}
		
		// Parallax effect for all parallax sections (only on desktop)
		if ($(window).width() > 768) {
			$('.parallax-bg').each(function() {
				var $this = $(this);
				var sectionTop = $this.closest('section').offset().top;
				var sectionHeight = $this.closest('section').outerHeight();
				var scrollPosition = scroll - sectionTop;
				var rate = scrollPosition * -0.3;
				
				// Only apply parallax when section is in view
				if (scrollPosition >= -sectionHeight && scrollPosition <= sectionHeight) {
					$this.css('transform', 'translateY(' + rate + 'px)');
				}
			});
		}
		
		ticking = false;
	}
	
	$(window).scroll(function() {
		if (!ticking) {
			requestAnimationFrame(updateParallax);
			ticking = true;
		}
	});

	// Smooth scrolling for anchor links
	$('a[href^="#"]').on('click', function(event) {
		var target = $(this.getAttribute('href'));
		if (target.length) {
			event.preventDefault();
			$('html, body').stop().animate({
				scrollTop: target.offset().top
			}, 1000);
		}
	});

	// Enable offer modal functionality
	$(document).ready(function() {
		// Show modal after page loads
		setTimeout(function() {
			var dismissed = sessionStorage.getItem('offerDismissed');
			if (!dismissed) {
				$('#offerModal').modal({
					backdrop: 'static',
					keyboard: true,
					show: true
				});
			}
		}, 2000); // Show after 2 seconds

		// Handle modal close actions
		$('#offerLaterBtn, #offerCloseX').on('click', function() {
			sessionStorage.setItem('offerDismissed', '1');
			$('#offerModal').modal('hide');
			// Show floating widget after modal is dismissed
			setTimeout(function() {
				if (window.OfferWidget) {
					window.OfferWidget.show();
				}
			}, 1000);
		});

		// Handle WhatsApp booking
		$('#offerWhatsAppBtn').on('click', function() {
			sessionStorage.setItem('offerDismissed', '1');
			var message = encodeURIComponent('Hi! I want to book the Day Package at ₹799.');
			var waNumber = '918277385225';
			var waUrl = 'https://wa.me/' + waNumber + '?text=' + message;
			window.open(waUrl, '_blank');
			$('#offerModal').modal('hide');
		});
	});
});