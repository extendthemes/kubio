import { use as registerMiddleware } from '@wordpress/api-fetch';
import { addQueryArgs, getQueryArgs } from '@wordpress/url';
import { unset } from 'lodash';

/**
 * This api fetch middleware is designed to remove the kubio style parameter on block server side render
 * when the blocks are in starting with core/
 */
registerMiddleware( ( options, next ) => {
	const blockRenderPath = options?.path?.match(
		/(.*)\/block-renderer\/core\/(.*?)\?/
	)?.[ 0 ];

	if ( blockRenderPath && options.method.toLowerCase() === 'get' ) {
		const args = getQueryArgs( options.path );
		unset( args, 'attributes.kubio.style' );
		options.path = addQueryArgs( blockRenderPath, args );
	}

	return next( options );
} );
