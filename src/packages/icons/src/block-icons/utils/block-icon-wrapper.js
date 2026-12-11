import { Children, isValidElement } from '@wordpress/element';
import { SVG } from '@wordpress/primitives';

const BACKGROUND_CLASS_NAME = 'kubio-block-icon-background-part';
const GRADIENT_CLASS_NAME = 'kubio-block-icon-gradient-part';

/**
 * A Kubio block icon: one color, from `--kubio-block-icon-color-primary` ( the fill of the svg ). The icons used to
 * render a gradient of their own ( a style element and a gradient in each svg: ~115 stylesheets added to the page
 * when the inserter opened, the whole page styled again ) and a background shape that is hidden everywhere: both are
 * gone, the gradient props ( x1, y1, x2, y2 ) are not used anymore.
 *
 * @param {Object}   props
 * @param {Function} props.children  Renders the shapes, gets the class names of the parts.
 * @param {string}   props.className Extra class names of the svg.
 */
const BlockIconWrapper = ( { children, className = '' } ) => {
	const shapes = children( {
		gradientClassName: GRADIENT_CLASS_NAME,
		backgroundClassName: BACKGROUND_CLASS_NAME,
	} );

	// the shapes without the background one ( the icons return a fragment of paths ), each shape once: several icons
	// draw every shape twice, once plain and once as the gradient part ( the same `d` / rect )
	const parts = isValidElement( shapes ) ? shapes.props.children : shapes;
	const seen = new Set();
	const visibleParts = Children.toArray( parts )
		.filter( ( part ) => part?.props?.className !== BACKGROUND_CLASS_NAME )
		.reverse()
		.filter( ( part ) => {
			const { d, x, y, width, height, cx, cy, r } = part?.props || {};
			const shape = JSON.stringify( [
				part?.type,
				d,
				x,
				y,
				width,
				height,
				cx,
				cy,
				r,
			] );
			if ( seen.has( shape ) ) {
				return false;
			}
			seen.add( shape );
			return true;
		} )
		.reverse();

	return (
		<SVG
			className={ `kubio-block-icon ${ className }` }
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 512 512"
		>
			{ visibleParts }
		</SVG>
	);
};

export { BlockIconWrapper };
