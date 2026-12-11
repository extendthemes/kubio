// --kubio-navigation-above: the first navigation's height, 0 when it overlaps the hero ( Screen below navigation ).
( function () {
	const selector = '.wp-block-kubio-navigation__outer';

	const start = ( navigation ) => {
		const write = () => {
			const above = navigation.classList.contains(
				'h-navigation_overlap'
			)
				? 0
				: navigation.offsetHeight;

			document.documentElement.style.setProperty(
				'--kubio-navigation-above',
				above + 'px'
			);
		};

		write();
		window.addEventListener( 'resize', write );

		if ( window.ResizeObserver ) {
			new ResizeObserver( write ).observe( navigation );
		}
	};

	const observer = new MutationObserver( ( mutations ) => {
		for ( const mutation of mutations ) {
			for ( const node of mutation.addedNodes ) {
				if ( node.nodeType === 1 && node.matches( selector ) ) {
					observer.disconnect();
					start( node );
					return;
				}
			}
		}
	} );

	observer.observe( document.documentElement, {
		childList: true,
		subtree: true,
	} );

	document.addEventListener( 'DOMContentLoaded', () =>
		observer.disconnect()
	);
} )();
