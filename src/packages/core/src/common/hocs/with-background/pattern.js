import { bgPatternLayer } from '@kubio/style-manager';
import classnames from 'classnames';

// The background's pattern in the canvas, as PHP's BackgroundPattern draws it on the site.
const BackgroundPattern = ( { value } ) => {
	const layer = bgPatternLayer( value );
	return (
		layer && (
			<div
				className={ classnames( layer.className ) }
				style={ layer.style }
			/>
		)
	);
};

export { BackgroundPattern };
