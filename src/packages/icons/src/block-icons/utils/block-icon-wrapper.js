import { SVG } from '@wordpress/primitives';
import { generate } from 'shortid';

const BlockIconWrapper = ( props ) => {
	const key = generate();
	const className = `kubio-block-icon-${ key }`;

	const { children, className: svgClassName = '' } = props;

	return (
		<SVG
			className={ `kubio-block-icon ${ svgClassName }` }
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 512 512"
		>
			{ children( {
				gradientClassName: [
					className,
					'kubio-block-icon-gradient-part',
				].join( ' ' ),
				backgroundClassName: [
					'kubio-block-icon-background-part',
				].join( ' ' ),
			} ) }
		</SVG>
	);
};

export { BlockIconWrapper };
