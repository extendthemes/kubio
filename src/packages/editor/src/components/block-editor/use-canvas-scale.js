import { useCanvasDesktopWidth, useFitCanvasToScreen } from '@kubio/core-hooks';
import { useLayoutEffect, useMemo, useState } from '@wordpress/element';

// under this the canvas would be too small to edit comfortably: it keeps its width ( and, under 1024px, the tablet
// styles ) instead. At the 1400px default layout: 0.69 is a 1366px window, 0.63 a 1280px one, 0.56 a landscape iPad 10
// ( 1180px ), 0.5 about 1100px
const MIN_CANVAS_SCALE = 0.5;

// the desktop canvas frame: a gutter on each side ( the section switcher handles sit on the page edges ), room above
// for most of the first block's toolbar ( so it covers less of the header controls ), a smaller gap below
export const CANVAS_GUTTER = 20;
export const CANVAS_GAP_TOP = 30;
export const CANVAS_GAP_BOTTOM = 24;

/**
 * The desktop canvas size: the room in the editor view less the gutters and the gaps. With less room than the desktop
 * canvas width it is laid out at that width and scaled down to the room there is, so the page shows as on a desktop
 * ( Settings > Editor Settings > Canvas: "Fit the canvas to the screen" and the width ). The iframe element is
 * scaled, not its content: the media queries inside follow the iframe width.
 *
 * @param {Object} viewRef    The element that holds the canvas ( its size is the room there is )
 * @param {string} deviceType The previewed device
 * @return {Object|null} { scale, width, height }: the scale and the canvas size before the scale; null when the canvas
 *                       is not the desktop one ( or not measured yet )
 */
export const useCanvasScale = ( viewRef, deviceType ) => {
	const [ fitCanvasToScreen ] = useFitCanvasToScreen();
	const [ desktopWidth ] = useCanvasDesktopWidth();
	const [ size, setSize ] = useState( null );

	useLayoutEffect( () => {
		const view = viewRef.current;
		const ResizeObserver = view?.ownerDocument?.defaultView?.ResizeObserver;
		if ( ! view || ! ResizeObserver ) {
			return;
		}

		const observer = new ResizeObserver( ( [ entry ] ) => {
			const { width, height } = entry.contentRect;
			setSize( ( previous ) =>
				previous &&
				previous.width === width &&
				previous.height === height
					? previous
					: { width, height }
			);
		} );
		observer.observe( view );

		return () => observer.disconnect();
	}, [ viewRef ] );

	return useMemo( () => {
		if ( deviceType !== 'Desktop' || ! size ) {
			return null;
		}

		const width = size.width - 2 * CANVAS_GUTTER;
		const height = size.height - CANVAS_GAP_TOP - CANVAS_GAP_BOTTOM;
		const scale = width / desktopWidth;

		// a scale that rounds to 100% ( a few px short of the desktop width ) is not worth it: it only blurs the page
		if (
			! fitCanvasToScreen ||
			Math.round( scale * 100 ) >= 100 ||
			scale < MIN_CANVAS_SCALE
		) {
			return { scale: 1, width, height };
		}

		return {
			scale,
			width: desktopWidth,
			height: height / scale,
		};
	}, [ fitCanvasToScreen, desktopWidth, deviceType, size ] );
};
