import { forwardRef } from '@wordpress/element';

// eslint-disable-next-line no-unused-vars -- forwardRef warns when the render function does not take ( props, ref )
const InnerBlocksNoWrapper = forwardRef( ( props, ref ) => {
	const { children } = props;
	return children;
} );

export { InnerBlocksNoWrapper };
