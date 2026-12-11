import { generateId } from './generate-id';
import { isArray, get, set, unset } from 'lodash';
import { isGutentagPrefixed } from './is-gutentag-prefixed';
import { applyFilters } from '@wordpress/hooks';

const isKubioEditor = () => {
	return applyFilters( 'kubio.is-kubio-editor', !! top.isKubioBlockEditor );
};

const walker = ( block, options = {}, linkedRefs ) => {
	const { keepLinkedStyleRefs = true, onlyHashes = false } = options;
	let name, attributes, innerBlocks;

	if ( isArray( block ) ) {
		[ name, attributes, innerBlocks ] = block;
	} else {
		attributes = block?.attributes;
		innerBlocks = block?.innerBlocks;
	}

	name = name || block?.name;

	if ( ! isGutentagPrefixed( name ) ) {
		if ( isArray( block ) ) {
			return block;
		}
		return block;
	}

	const currentStyleRef = get( attributes, 'kubio.styleRef', null );
	let nextStyleRef = generateId();

	if ( currentStyleRef && keepLinkedStyleRefs ) {
		nextStyleRef = get(
			linkedRefs,
			`${ currentStyleRef }.value`,
			generateId()
		);

		const hits = get( linkedRefs, `${ currentStyleRef }.hits`, 0 );

		linkedRefs = set( linkedRefs, currentStyleRef, {
			value: nextStyleRef,
			hits: hits + 1, // this is for debug only
		} );
	}

	const newAttributes = {
		...attributes,
		kubio: {
			...attributes?.kubio,
			styleRef: onlyHashes ? currentStyleRef : nextStyleRef,
			hash: generateId(),
		},
	};

	const newInnerBlocks = ( innerBlocks || [] ).map( ( innerBlock ) =>
		walker( innerBlock, keepLinkedStyleRefs, linkedRefs )
	);

	if ( isArray( block ) ) {
		//transformBlockToTemplate
		return [ name, newAttributes, newInnerBlocks ];
	}
	return {
		...block,
		attributes: newAttributes,
		innerBlocks: newInnerBlocks,
	};
};

const refreshBlockStyleRefs = (
	block,
	{ keepLinkedStyleRefs = true, onlyHashes = false } = {}
) => {
	const linkedRefs = {};
	return walker( block, { keepLinkedStyleRefs, onlyHashes }, linkedRefs );
};

/**
 * Gives every Kubio block a `kubio.styleRef` and a `kubio.hash` when it has none. The existing values are kept, so
 * linked blocks stay linked. Works on blocks ( `{ name, attributes, innerBlocks }` ), templates
 * ( `[ name, attributes, innerBlocks ]` ) and arrays of either. Returns new objects; the input is not changed.
 *
 * @param {Object|Array} blocks
 * @return {Object|Array} The blocks with the missing refs filled.
 */
const ensureBlockStyleRefs = ( blocks ) => {
	if ( ! blocks ) {
		return blocks;
	}

	const isTemplate = isArray( blocks ) && typeof blocks[ 0 ] === 'string';

	if ( isArray( blocks ) && ! isTemplate ) {
		return blocks.map( ensureBlockStyleRefs );
	}

	const [ name, attributes, innerBlocks ] = isTemplate
		? blocks
		: [ blocks.name, blocks.attributes, blocks.innerBlocks ];

	let nextAttributes = attributes;
	if ( isGutentagPrefixed( name ) ) {
		const kubio = attributes?.kubio || {};
		if ( ! kubio.styleRef || ! kubio.hash ) {
			nextAttributes = {
				...attributes,
				kubio: {
					...kubio,
					styleRef: kubio.styleRef || generateId(),
					hash: kubio.hash || generateId(),
				},
			};
		}
	}

	const nextInnerBlocks = isArray( innerBlocks )
		? innerBlocks.map( ensureBlockStyleRefs )
		: innerBlocks;

	if ( isTemplate ) {
		const next = [ name, nextAttributes ];
		if ( blocks.length > 2 ) {
			next.push( nextInnerBlocks );
		}
		return next;
	}

	return {
		...blocks,
		attributes: nextAttributes,
		innerBlocks: nextInnerBlocks,
	};
};

const walkTemplateInnerBlocks = ( blocks, callback ) => {
	blocks = ! isArray( blocks ) ? [ blocks ] : blocks;

	blocks.forEach( ( block ) => {
		if ( ! block ) {
			return;
		}
		callback( block );
		walkTemplateInnerBlocks( block[ 2 ] || [], callback );
	} );
};

const variationRemoveRefs = ( variation ) => {
	unset( variation, `attributes.kubio.styleRef` );
	unset( variation, `attributes.kubio.hash` );

	walkTemplateInnerBlocks( variation.innerBlocks, ( block ) => {
		unset( block, `1.kubio.styleRef` );
		unset( block, `1.kubio.hash` );
	} );

	return variation;
};

const normalizeVariation = ( variation ) => {
	let _variation;
	if ( ! isKubioEditor() ) {
		_variation = variationRemoveRefs( variation );
	} else {
		_variation = refreshBlockStyleRefs( variation );
	}

	return _variation;
};

export { refreshBlockStyleRefs, ensureBlockStyleRefs, normalizeVariation };
