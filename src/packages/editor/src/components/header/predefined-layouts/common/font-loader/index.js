import {
	memo,
	useEffect,
	useCallback,
	useMemo,
	createPortal,
} from '@wordpress/element';
import _ from 'lodash';

const FontLoader = memo( ( { fontsToLoad } ) => {
	const onStyleLoaded = useCallback(
		( e ) => {
			const node = e.target;
			node.rel = 'stylesheet';
		},
		[ fontsToLoad ]
	);

	if ( ! Array.isArray( fontsToLoad ) ) {
		return <></>;
	}

	return (
		<>
			{ fontsToLoad.map( ( fontFamily ) => (
				<link
					href={ `https://fonts.googleapis.com/css?family=${ fontFamily }&display=swap` }
					key={ fontFamily }
					rel="preload"
					as="style"
					onLoad={ onStyleLoaded }
				/>
			) ) }
		</>
	);
} );

export { FontLoader };
