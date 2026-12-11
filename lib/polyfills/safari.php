<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Feature tests for Safari, in the page head: flex gap ( Safari before 14.1, iOS before 14.5 ) and
 * background-attachment: fixed ( iOS, iPadOS ). Each adds a class to <html> when the browser lacks the feature
 * ( kubio-enable-gap-fallback, kubio-attachment-fixed-support-fallback, styles/partials/_polyfills.scss ).
 *
 * Printed for every browser: the tests run in the browser, so the HTML is the same for every visitor and a page
 * cache can serve it. They used to be printed only for the user agents wolfcast/browser-detection reported as Apple.
 */
function kubio_safari_gap_fallback() {
	ob_start();
	?>
			<script>
				(function(){
					var flex = document.createElement('div');
					flex.style.display = 'flex';
					flex.style.flexDirection = 'column';
					flex.style.rowGap = '1px';

					// create two, elements inside it
					flex.appendChild(document.createElement('div'));
					flex.appendChild(document.createElement('div'));

					// append to the DOM (needed to obtain scrollHeight)
					document.documentElement.appendChild(flex);
					var isSupported = flex.scrollHeight === 1; // flex container should be 1px high from the row-gap
					flex.parentNode.removeChild(flex);

					if(!isSupported){
						console.warn('Kubio - Browser does not support flex gap ');
						document.documentElement.classList.add('kubio-enable-gap-fallback');
					}
				})();
			</script>
	<?php
	wp_print_inline_script_tag( kubio_script_from_buffer( ob_get_clean() ) );
}

function kubio_safari_attachment_fixed_fallback() {
	ob_start();
	?>
					<script>
						(function(){
							var docEL = document.documentElement;
							var style = docEL.style;
							if (!("backgroundAttachment" in style)) return false;
							var oldValue = style.backgroundAttachment;
							style.backgroundAttachment = "fixed";
							var isSupported = (style.backgroundAttachment === "fixed");
							style.backgroundAttachment = oldValue;

							if(navigator.userAgent.toLowerCase().indexOf('mac') !== -1 && navigator.maxTouchPoints){
								isSupported = false;
							}

							if(!isSupported){
								console.warn('Kubio - Browser does not support attachment fix');
								document.documentElement.classList.add('kubio-attachment-fixed-support-fallback');
							}
						})()
					</script>

	<?php
	wp_print_inline_script_tag( kubio_script_from_buffer( ob_get_clean() ) );
}

add_action( 'wp_head', 'kubio_safari_gap_fallback', 5 );
add_action( 'wp_head', 'kubio_safari_attachment_fixed_fallback', 5 );
