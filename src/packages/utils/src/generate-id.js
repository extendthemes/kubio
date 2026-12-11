import { customAlphabet } from 'nanoid';

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
// the shortid alphabet: the ids stay valid in class names ( style-{ref}-{element} ) and look like the ones already saved
const ALPHABET = `0123456789${ LETTERS }_-`;

// the usual shortid length
const DEFAULT_SIZE = 9;

const firstLetter = customAlphabet( LETTERS, 1 );
const rest = customAlphabet( ALPHABET, DEFAULT_SIZE - 1 );

/**
 * A short random id: style refs, hashes, keys. Every Kubio package makes its ids here, so the algorithm can change in
 * one place ( it was shortid, slow on load: a crypto call for each part of each id; nanoid needs two here ).
 *
 * It always starts with a letter ( never a digit, "-" or "_" ), so it is also a valid html id or css class on its own.
 *
 * @param {number} size the length, 9 by default
 * @return {string} the id
 */
export const generateId = ( size = DEFAULT_SIZE ) =>
	firstLetter() + rest( Math.max( size, 1 ) - 1 );
