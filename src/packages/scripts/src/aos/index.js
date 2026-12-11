const onAnimationEnd = ( event ) => {
	const { target } = event;
	target.removeEventListener( 'animationend', onAnimationEnd );
	setTimeout( () => {
		target.classList.add( 'kubio-aos-hide-animation' );
	}, 50 );
};

const getComputedAnimationDelay = ( target ) => {
	const { getComputedStyle } = target.ownerDocument.defaultView;
	const animationDelay = getComputedStyle( target ).animationDelay;

	if ( animationDelay.includes( 'ms' ) ) {
		return parseInt( animationDelay.replace( 'ms', '' ) ) || 0;
	}

	if ( animationDelay.includes( 's' ) ) {
		return parseFloat( animationDelay.replace( 's', '' ) ) * 1000 || 0;
	}
	if ( ! isNaN( parseFloat( animationDelay ) ) ) {
		return parseFloat( animationDelay );
	}

	return 0;
};

const observe = ( element ) => {
	const intersectionObserver = new window.IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				const { target, isIntersecting } = entry;
				const animation =
					target.getAttribute( 'data-kubio-aos' ) || 'none';
				if (
					! isIntersecting ||
					animation === 'none' ||
					target.getAttribute( 'data-kubio-aos-executed' )
				) {
					return;
				}

				if ( target.closest( '.editor-styles-wrapper' ) ) {
					intersectionObserver.disconnect();
					return;
				}

				target.setAttribute( 'data-kubio-aos-executed', true );
				target.addEventListener( 'animationend', onAnimationEnd );
				target.classList.add( 'force-hide' );
				const delay = Math.max(
					0,
					getComputedAnimationDelay( target )
				);

				setTimeout( () => {
					target.classList.remove( 'force-hide' );
				}, delay );

				setTimeout( () => {
					target.classList.add( 'animated', animation );
				}, 50 );
				intersectionObserver.disconnect();
			} );
		},
		{
			threshold: 0.1,
		}
	);

	intersectionObserver.observe( element );
};

const ready = ( callback ) => {
	// in case the document is already rendered
	if ( document.readyState !== 'loading' ) {
		callback();
	}
	// modern browsers
	else if ( document.addEventListener ) {
		document.addEventListener( 'DOMContentLoaded', callback );
	}
	// IE <= 8
	else {
		document.attachEvent( 'onreadystatechange', function () {
			if ( document.readyState === 'complete' ) {
				callback();
			}
		} );
	}
};

ready( () =>
	[ ...document.querySelectorAll( '[data-kubio-aos]' ) ].forEach( observe )
);
