import { normalizeVariation } from '@kubio/utils';
import {
	registerBlockType,
	unregisterBlockType,
	unstable__bootstrapServerSideBlockDefinitions as bootstrapServerSideBlockDefinitions,
} from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';
import _, { isFunction, set } from 'lodash';

const registerBlockWithStyle = ( block ) => {
	if ( ! block ) {
		return;
	}
	const { metadata, settings } = block;
	const { name } = metadata;
	// set html support false by default on all blocks
	if ( settings?.supports?.html === undefined ) {
		set( settings, 'supports.html', false );
	}

	if ( settings.variations ) {
		settings.variations.map( ( variation ) =>
			normalizeVariation( variation )
		);
	}

	if ( metadata ) {
		bootstrapServerSideBlockDefinitions( { [ name ]: metadata } );
	}

	if ( isFunction( settings.edit ) ) {
		settings.edit.displayName = `@BlockEdit:${ name }`;
	}

	//github.com/WordPress/gutenberg/blob/6c75f564528e883970454c5727e33fa3fe569335/packages/blocks/src/store/process-block-type.js#L216
	// in wp6.8 they added a check if the parent was not array or undefined it will not register the block. Kinda weird if you ask me
	//because they are not backward compatible and they don't check for other falsey values but we handle the case
	if ( _.isEmpty( settings?.parent ) ) {
		settings.parent = undefined;
	}

	if ( settings.apiVersion === undefined ) {
		settings.apiVersion = 3;
	}

	registerBlockType( name, settings );
};

const replacedBlocks = {};
const replaceBlock = ( newBlock, global = false ) => {
	if ( ! global ) {
		if ( ! window.isKubioBlockEditor ) {
			return;
		}
	}
	const blockName = newBlock.metadata.name;
	const replaceFunction = ( settings, name ) => {
		if ( name === blockName && ! replacedBlocks[ blockName ] ) {
			replacedBlocks[ blockName ] = true;
			setTimeout( () => {
				unregisterBlockType( blockName );
				registerBlockWithStyle( newBlock );
			} );
		}

		return settings;
	};

	addFilter(
		'blocks.registerBlockType',
		`kubio/replace-lock/${ blockName }`,
		replaceFunction
	);
};

export { replaceBlock, registerBlockWithStyle };
