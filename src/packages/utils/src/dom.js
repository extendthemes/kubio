import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { debounce } from 'lodash';

const getPreviewElementByModelId = function (
	clientId,
	document = window.document
) {
	try {
		//block-editor-list-view-leaf are the list in the block list view. They also have data-block
		return document.querySelector(
			`[data-block="${ clientId }"]:not(.block-editor-list-view-leaf)`
		);
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
		return null;
	}
};

const getBrowser = () => {
	const navigator = window.navigator;
	const nAgt = navigator.userAgent;
	let browserName = navigator.appName;
	let fullVersion = '' + parseFloat( navigator.appVersion );
	let nameOffset, verOffset;

	// In Opera 15+, the true version is after "OPR/"

	if ( ( verOffset = nAgt.indexOf( 'OPR/' ) ) !== -1 ) {
		browserName = 'Opera';
		fullVersion = nAgt.substring( verOffset + 4 );
	}
	// In older Opera, the true version is after "Opera" or after "Version"
	else if ( ( verOffset = nAgt.indexOf( 'Opera' ) ) !== -1 ) {
		browserName = 'Opera';
		fullVersion = nAgt.substring( verOffset + 6 );
		if ( ( verOffset = nAgt.indexOf( 'Version' ) ) !== -1 ) {
			fullVersion = nAgt.substring( verOffset + 8 );
		}
	}
	// In MSIE, the true version is after "MSIE" in userAgent
	else if ( ( verOffset = nAgt.indexOf( 'MSIE' ) ) !== -1 ) {
		browserName = 'Microsoft Internet Explorer';
		fullVersion = nAgt.substring( verOffset + 5 );
	}
	// In Chrome, the true version is after "Chrome"
	else if ( ( verOffset = nAgt.indexOf( 'Chrome' ) ) !== -1 ) {
		browserName = 'Google Chrome';
		fullVersion = nAgt.substring( verOffset + 7 );
	}
	// In Safari, the true version is after "Safari" or after "Version"
	else if ( ( verOffset = nAgt.indexOf( 'Safari' ) ) !== -1 ) {
		browserName = 'Safari';
		fullVersion = nAgt.substring( verOffset + 7 );
		if ( ( verOffset = nAgt.indexOf( 'Version' ) ) !== -1 ) {
			fullVersion = nAgt.substring( verOffset + 8 );
		}
	}
	// In Firefox, the true version is after "Firefox"
	else if ( ( verOffset = nAgt.indexOf( 'Firefox' ) ) !== -1 ) {
		browserName = 'Mozilla Firefox';
		fullVersion = nAgt.substring( verOffset + 8 );
	}
	// In most other browsers, "name/version" is at the end of userAgent
	else if (
		( nameOffset = nAgt.lastIndexOf( ' ' ) + 1 ) <
		( verOffset = nAgt.lastIndexOf( '/' ) )
	) {
		browserName = nAgt.substring( nameOffset, verOffset );
		fullVersion = nAgt.substring( verOffset + 1 );
		if ( browserName.toLowerCase() === browserName.toUpperCase() ) {
			browserName = navigator.appName;
		}
	}

	return {
		name: browserName.toLowerCase(),
		version: fullVersion.split( ' ' ).shift(),
	};
};

/**
 *
 * @param {HTMLElement} element
 * @param {Object}      options
 */
const scrollIntoView = (
	element,
	options = {
		block: 'start',
		smooth: true,
		onScrollEnd: null,
	}
) => {
	const thresholdsMap = {
		start: 0.1,
		center: 0.4,
		end: 0.9,
	};

	if ( ! element ) {
		return;
	}

	const threshold = thresholdsMap[ options.block ] || 0.1;

	const win = element.ownerDocument.defaultView;

	const monitor = debounce( ( entries, observer ) => {
		const entry = entries[ 0 ];
		if ( entry.intersectionRatio >= threshold ) {
			options.onScrollEnd?.();
			observer?.disconnect?.();
		}
	}, 200 );

	const observer = new win.IntersectionObserver( monitor, {
		root: null,
		rootMargin: '0px',
		threshold,
	} );

	element.scrollIntoView( {
		behavior: options.smooth ? 'smooth' : 'auto',
		block: options.block || 'start',
	} );
	observer.observe( element );
};

const useResizeObserver = ( element ) => {
	const elementRef = useRef( element );
	const [ size, setSize ] = useState( { width: 0, height: 0 } );

	const updateSize = useCallback( ( el ) => {
		setSize( () => {
			const rect = el.getBoundingClientRect();

			return {
				width: rect.width,
				height: rect.height,
			};
		} );
	}, [] );

	const updateSizeRef = useRef( updateSize );

	useEffect( () => {
		updateSizeRef.current = updateSize;
	}, [ updateSize ] );

	const observer = useMemo( () => {
		return new ResizeObserver( () => {
			updateSizeRef.current( elementRef.current );
		} );
	}, [] );

	useEffect( () => {
		if ( element ) {
			elementRef.current = element;
			observer.observe( element );
			updateSizeRef.current( element );
		}

		return () => {
			observer.disconnect();
		};
	}, [ element, observer ] );

	return size;
};

/**
 * The scale an element's iframe is shown at in the page ( the Kubio desktop canvas is scaled down on narrow screens,
 * use-canvas-scale.js ): a size measured inside the iframe times this is its size in the page. 1 outside an iframe.
 *
 * @param {Element} element An element, in an iframe or not
 * @return {number} The scale
 */
const getFrameScale = ( element ) => {
	const frame = element?.ownerDocument?.defaultView?.frameElement;
	if ( ! frame?.offsetWidth ) {
		return 1;
	}

	return frame.getBoundingClientRect().width / frame.offsetWidth || 1;
};

export {
	getBrowser,
	getFrameScale,
	getPreviewElementByModelId,
	scrollIntoView,
	useResizeObserver,
};
