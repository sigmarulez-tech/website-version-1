# CSS and Font Dependencies Documentation

## CSS Dependencies

The following CSS files are required for proper styling of the resort website:

1. **Bootstrap CSS**
   - `css/bootstrap.css` - Main Bootstrap styles
   - `css/bootstrap.min.css` - Minified Bootstrap styles (v4.3.1)

2. **jQuery UI CSS**
   - `css/jquery-ui.css` - jQuery UI styles for interactive components

3. **Owl Carousel CSS**
   - `css/owl.carousel.min.css` - Owl Carousel slider styles
   - `css/owl.theme.default.min.css` - Owl Carousel theme styles

4. **Magnific Popup CSS**
   - `css/magnific-popup.css` - Lightbox popup styles

5. **Bootstrap Datepicker CSS**
   - `css/bootstrap-datepicker.css` - Date picker component styles

6. **Animation CSS**
   - `css/animate.css` - Animation effects

7. **AOS CSS**
   - `css/aos.css` - Animate on scroll library styles

8. **Custom CSS**
   - `css/style.css` - Main custom styles for the website
   - `css/resort-tabs.css` - Custom styles for resort tabs

## Font Dependencies

1. **Icomoon Icons**
   - `fonts/icomoon/style.css` - Icon font styles
   - `fonts/icomoon/fonts/icomoon.eot` - EOT font file
   - `fonts/icomoon/fonts/icomoon.svg` - SVG font file
   - `fonts/icomoon/fonts/icomoon.ttf` - TTF font file
   - `fonts/icomoon/fonts/icomoon.woff` - WOFF font file

2. **Flaticon Icons**
   - `fonts/flaticon/font/flaticon.css` - Flaticon styles
   - `fonts/flaticon/font/Flaticon.eot` - EOT font file
   - `fonts/flaticon/font/Flaticon.svg` - SVG font file
   - `fonts/flaticon/font/Flaticon.ttf` - TTF font file
   - `fonts/flaticon/font/Flaticon.woff` - WOFF font file

3. **FontAwesome**
   - `fonts/fontawesome/css/*` - FontAwesome CSS files
   - `fonts/fontawesome/fonts/*` - FontAwesome font files

4. **Ionicons**
   - `fonts/ionicons/css/*` - Ionicons CSS files
   - `fonts/ionicons/fonts/*` - Ionicons font files

## Notes

- All CSS files should be properly linked in the HTML files using relative paths
- Font files should be accessible via the paths referenced in their respective CSS files
- For production, consider using a CDN for common libraries like Bootstrap and jQuery UI
- Ensure all font files are in the correct directories to avoid 404 errors