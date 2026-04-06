import { cloneDeep, get, merge } from 'lodash';
import { getBlockTransform } from './block-transforms';
import generateShortId from 'shortid';
import { Log } from '@kubio/log';
import { kubioCloneDeep } from '@kubio/utils';

function walkTemplateBlocks( block, callback, path = [] ) {
	const [ name, , innerBlocks = [] ] = block;
	callback( block, path );

	if ( ! get( getBlockTransform( name ), 'walkChildren', true ) ) {
		return;
	}

	innerBlocks.forEach( ( innerBlock, index ) => {
		walkTemplateBlocks( innerBlock, callback, [ ...path, 2, index ] );
	} );
}

const generateElementId = ( element, indexByElementName ) => {
	const elementName = ( element.name || 'el' ).replace( /-/g, '' );
	if ( indexByElementName[ elementName ] === undefined ) {
		indexByElementName[ elementName ] = 0;
	} else {
		indexByElementName[ elementName ]++;
	}
	const getRandomTextForElementId = () => {
		//remove - from random text to use - as separator. if the random text also generates - it messes up the logic to split parts
		return generateShortId().replace( /-/g, '' );
	};
	return (
		elementName +
		'-' +
		getRandomTextForElementId() +
		'-' +
		getRandomTextForElementId() +
		'-' +
		indexByElementName[ elementName ]
	);
};

const normalizeSection = (
	sectionTemplate,
	sectionCategory,
	{ includeContent = false } = {}
) => {
	const isTemplatePart = [
		'kubio/header',
		'kubio/sidebar',
		'kubio/footer',
	].includes( sectionTemplate[ 0 ] );
	const indexByElementName = {};
	const columns = [];
	const context = {
		sectionCategory,
		includeContent,
		isTemplatePart,
	};

	const newColumn = ( extraContext = {} ) =>
		columns.push( {
			context: merge( kubioCloneDeep( context ), extraContext ),
			elements: [],
			type: 'column',
		} );

	const addColumnElement = ( content ) => {
		try {
			columns[ columns.length - 1 ].elements.push( {
				id: generateElementId( content, indexByElementName ),
				...content,
			} );
		} catch ( e ) {
			// eslint-disable-next-line no-console
			Log.error( 'Kubio AI: Error element to column', e, [
				sectionTemplate,
				content,
			] );
		}
	};

	walkTemplateBlocks( sectionTemplate, function ( block, path ) {
		const [ name, attributes ] = block;

		getBlockTransform( name )?.transform( {
			block,
			path,
			context,
			newColumn,
			addColumnElement: ( content ) =>
				addColumnElement( {
					...content,
					short_desc: get( attributes, [ 'kubioAI', 'desc' ], null ),
				} ),
			includeContent,
		} );
	} );

	return columns.filter( ( column ) => column.elements.length );
};

export { normalizeSection };
