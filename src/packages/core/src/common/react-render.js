import { createRoot } from '@wordpress/element';

const dataMap = new WeakMap();

// WP 7.0+ ships React 18+: createRoot is always there ( render / unmountComponentAtNode are gone in React 19 )
const reactRender = ( component, container ) => {
	const root = createRoot( container );
	dataMap.set( container, root );
	root.render( component );
};

const reactUnmount = ( container ) => {
	dataMap.get( container )?.unmount();
	dataMap.delete( container );
};

export { reactRender, reactUnmount };
