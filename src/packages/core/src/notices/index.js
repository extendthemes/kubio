import { useDispatch } from '@wordpress/data';
import { generateId } from '@kubio/utils';

const useKubioNotices = () => {
	const { createErrorNotice, createSuccessNotice, removeNotice } =
		useDispatch( 'core/notices' );

	const createKubioSuccessNotice = ( content, options ) => {
		// the id given in the options, or a new one ( it took the whole options object as the id )
		const id = options?.id ?? `kubio-notice-` + generateId();

		const result = createSuccessNotice( content, {
			type: 'snackbar',
			...options,
			id,
		} );

		if ( options?.duration ) {
			setTimeout( () => {
				removeNotice( id );
			}, options.duration );
		}

		return result;
	};
	const createKubioErrorNotice = ( content, options ) => {
		// the id given in the options, or a new one ( it took the whole options object as the id )
		const id = options?.id ?? `kubio-notice-` + generateId();

		const result = createErrorNotice( content, {
			type: 'snackbar',
			...options,
			id,
		} );

		if ( options?.duration ) {
			setTimeout( () => {
				removeNotice( id );
			}, options.duration );
		}

		return result;
	};
	return {
		createSuccessNotice: createKubioSuccessNotice,
		createErrorNotice: createKubioErrorNotice,
	};
};

export { useKubioNotices };
