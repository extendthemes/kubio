import { useEffect } from '@wordpress/element';

const useScrollToSelectedDemoPart = ( selectedDemoPart ) => {
	useEffect( () => {
		if ( ! selectedDemoPart ) {
			return;
		}

		const node = document.querySelector(
			`[data-unique-id="${ selectedDemoPart?.uniqueId }"]`
		);
		if ( ! node ) {
			return;
		}

		const inViewport = isInViewport( node );
		if ( inViewport ) {
			return;
		}
		node.scrollIntoView( {
			//disabled smoalwaoth scroll as it tires the eyes
			//behavior: 'smooth',
			block: 'center',
		} );
	}, [ selectedDemoPart ] );
};

function isInViewport( element ) {
	const rect = element.getBoundingClientRect();
	return (
		rect.top >= 0 &&
		rect.left >= 0 &&
		rect.bottom <=
			( window.innerHeight || document.documentElement.clientHeight ) &&
		rect.right <=
			( window.innerWidth || document.documentElement.clientWidth )
	);
}

export { useScrollToSelectedDemoPart };
