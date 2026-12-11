import { useMemo } from '@wordpress/element';

export const useIsInline = ( isActive, value ) => {
	if ( isActive ) {
		return true;
	}

	// if the selection covers the entire content, we consider it's not inline
	if ( value.start === 0 && value.end === value.formats.length ) {
		return false;
	}

	return Math.abs( value.end - value.start ) > 0;
};

export const useGetSelection = ( value ) => {
	return useMemo( () => {
		const { start = null, end = null, formats } = value || {};

		let selectionLength = 0;
		let isEntireContentSelected = false;

		if ( start !== null && end !== null ) {
			selectionLength = Math.abs( end - start );
		}

		const contentLength = formats ? formats.length : 0;

		if ( selectionLength === contentLength && contentLength !== 0 ) {
			isEntireContentSelected = true;
		}

		return {
			start,
			end,
			contentLength,
			selectionLength,
			isEntireContentSelected,
		};
	}, [ value ] );
};
