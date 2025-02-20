import { Log } from '@kubio/log';
import { get, set } from 'lodash';

let content = {};
const openedSessions = new Set();
let ended = true;

export const initGenerationSession = () => {
	if ( ended ) {
		ended = false;
		content = {};
	}

	const id = `session-` + openedSessions.size;
	openedSessions.add( id );

	return () => {
		openedSessions.delete( id );

		if ( openedSessions.size === 0 ) {
			ended = true;
			content = {};
		}
	};
};

export const setInGenerationSession = ( path, value ) => {
	if ( ended ) {
		Log.error( 'Generation session is not started' );
		return;
	}

	set( content, path, value );
};

/**
 *
 * @template T
 *
 * @param {string|string[]} path
 * @param {T}               fallback
 * @return {T} Return the generation section value
 */
export const getFromGenerationSession = ( path, fallback ) => {
	if ( ended ) {
		Log.error( 'Generation session is not started' );
		return fallback;
	}

	return get( content, path, fallback );
};
