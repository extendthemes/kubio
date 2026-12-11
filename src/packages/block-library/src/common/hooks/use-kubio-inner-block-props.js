import { STORE_KEY } from '@kubio/constants';
import {
	InnerBlocks,
	useBlockEditContext,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { isUndefined } from 'lodash';

const useKubioInnerBlockProps = ( props = {}, initialOptions = {} ) => {
	const options = initialOptions;
	const { clientId } = useBlockEditContext();
	const { isEmpty, isGutentagEditor } = useSelect(
		( select ) => {
			const innerBlocks =
				select( 'core/block-editor' ).getBlocks( clientId );
			const gutentagStore = select( STORE_KEY );

			return {
				isEmpty: innerBlocks.length === 0,
				isGutentagEditor: !! gutentagStore,
			};
		},
		[ clientId ]
	);

	const renderAppender = useMemo( () => {
		let appender = options.renderAppender;

		if ( isUndefined( appender ) || appender === true ) {
			appender = 'kubio-render-appender';
		}

		if ( appender === 'kubio-render-appender' ) {
			if ( isEmpty ) {
				appender = InnerBlocks.ButtonBlockAppender;
			} else if ( isGutentagEditor ) {
				appender = false;
			} else {
				appender = undefined;
			}
		}

		return appender;
	}, [ options.renderAppender, isEmpty, isGutentagEditor ] );

	return useInnerBlocksProps( props, {
		...options,
		renderAppender,
	} );
};

export { useKubioInnerBlockProps };
