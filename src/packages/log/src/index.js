import { isString } from 'lodash';

const logType = {
	INFO: 'info',
	WARN: 'warn',
	ERROR: 'error',
	SUCCESS: 'success',
};

const logStyles = {
	[ logType.INFO ]: {
		'background-color': '#666',
		color: '#fff',
	},
	[ logType.WARN ]: { 'background-color': 'yellow', color: 'black' },
	[ logType.ERROR ]: { 'background-color': 'red', color: '#fff' },
	[ logType.SUCCESS ]: { 'background-color': 'green', color: '#fff' },
};

const baseLog = ( type, args ) => {
	const styleObject = {
		...logStyles[ type ],
		padding: '2px',
	};

	const style = Object.keys( styleObject )
		.map( ( key ) => `${ key }:${ styleObject[ key ] }` )
		.join( ';' );

	const groupTitle = isString( args[ 0 ] ) ? args[ 0 ] : '';

	// eslint-disable-next-line no-console
	console.groupCollapsed(
		`%c Kubio - ${ type.toUpperCase() } `,
		style,
		groupTitle
	);

	// eslint-disable-next-line no-console
	console.log( ...args );
	// eslint-disable-next-line no-console
	console.trace();
	// eslint-disable-next-line no-console
	console.groupEnd();
};

export const Log = {
	/**
	 *
	 * @param {string} message
	 * @param {...any} args
	 */
	error: ( message, ...args ) => {
		baseLog( logType.ERROR, [ message, ...args ] );
	},
	/**
	 *
	 * @param {string} message
	 * @param {...any} args
	 */
	warn: ( message, ...args ) => {
		baseLog( logType.WARN, [ message, ...args ] );
	},
	/**
	 *
	 * @param {string} message
	 * @param {...any} args
	 */
	info: ( message, ...args ) => {
		baseLog( logType.INFO, [ message, ...args ] );
	},

	/**
	 *
	 * @param {string} message
	 * @param {...any} args
	 */
	success: ( message, ...args ) => {
		baseLog( logType.SUCCESS, [ message, ...args ] );
	},
};
