/**
 * window.addResizeListener( element, fn ) / window.removeResizeListener( element, fn ): calls fn when the element
 * changes size ( the navigation, the slider, the parallax and the video backgrounds use it ).
 *
 * It was the detect-element-resize polyfill ( scroll triggers added inside each element, their scroll positions read
 * and set on each check: forced layouts on page and editor load ). A ResizeObserver does the same now.
 */

const elementsData = new WeakMap();

// the element of a jQuery object too ( some callers pass one )
const toElement = ( element ) => ( element?.jquery ? element[ 0 ] : element );

const resizeObserver = window.ResizeObserver
	? new window.ResizeObserver( ( entries ) => {
			entries.forEach( ( entry ) => {
				const element = entry.target;
				const data = elementsData.get( element );

				if ( ! data ) {
					return;
				}

				// the border box, as offsetWidth / offsetHeight ( what the polyfill compared )
				const box = entry.borderBoxSize?.[ 0 ];
				const width = box ? box.inlineSize : element.offsetWidth;
				const height = box ? box.blockSize : element.offsetHeight;

				if ( width === data.width && height === data.height ) {
					return;
				}

				data.width = width;
				data.height = height;

				data.listeners
					.slice()
					.forEach( ( fn ) => fn.call( element, entry ) );
			} );
	  } )
	: null;

window.addResizeListener = function ( element, fn ) {
	element = toElement( element );

	if ( ! element || ! resizeObserver ) {
		return;
	}

	let data = elementsData.get( element );

	if ( ! data ) {
		// the polyfill made static elements relative ( for its triggers ): kept, styles may rely on it
		if (
			element.ownerDocument.defaultView.getComputedStyle( element )
				.position === 'static'
		) {
			element.style.position = 'relative';
		}

		data = { listeners: [], width: null, height: null };
		elementsData.set( element, data );
		resizeObserver.observe( element );
	}

	data.listeners.push( fn );
};

window.removeResizeListener = function ( element, fn ) {
	element = toElement( element );
	const data = element && elementsData.get( element );

	if ( ! data ) {
		return;
	}

	const index = data.listeners.indexOf( fn );

	if ( index !== -1 ) {
		data.listeners.splice( index, 1 );
	}

	if ( ! data.listeners.length ) {
		resizeObserver.unobserve( element );
		elementsData.delete( element );
	}
};
