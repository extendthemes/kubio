import { stripTags } from '@kubio/utils';
import _, { get, words } from 'lodash';
import { generateItemInitialData } from '@kubio/menu-data';
import { generateSiteStructure } from './api';
import { __ } from '@wordpress/i18n';
import { dispatch as rootDispatch, resolveSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
export const wordsCount = ( attributes, textPath ) => {
	const initial = get(
		attributes,
		[ 'kubioAI', 'meta', 'initialValues', 'words' ],
		null
	);

	if ( initial ) {
		return initial;
	}

	const text = get( attributes, textPath, '' );
	return words( stripTags( text ) ).length;
};

export const charactersCount = ( attributes, textPath ) => {
	const initial = get(
		attributes,
		[ 'kubioAI', 'meta', 'initialValues', 'chars' ],
		null
	);

	if ( initial ) {
		return initial;
	}

	const text = get( attributes, textPath, '' );

	return words( stripTags( text ) ).reduce(
		( sum, word ) => sum + word.length,
		0
	);
};

export const getSectionCloudCategory = ( category, rootCategory = false ) => {
	category = category.replace( /kubio(.*?)\//, '' );

	if ( rootCategory ) {
		switch ( category ) {
			case 'contact-info':
			case 'contact-map':
			case 'contact-form':
				category = 'contact';

				break;
		}
	}

	return category;
};

export const sectionTemplateBlockGetParents = (
	patternTemplate,
	blockPath
) => {
	// the array structure is something like [2,blockPosition,2,blockPosition,2,blockPosition]
	// we need to remove the last 2 elements to get the parent block
	let parentPath = [ ...blockPath ].slice( 0, -2 );
	const parents = [];

	while ( parentPath.length ) {
		const parent = get( patternTemplate, parentPath );

		parents.push( parent[ 0 ] );

		parentPath = parentPath.slice( 0, -2 );
	}

	return parents;
};

export const sectionTemplateBlockHasParent = (
	patternTemplate,
	blockPath,
	parentName
) => {
	const parents = sectionTemplateBlockGetParents(
		patternTemplate,
		blockPath
	);
	return parents.includes( parentName );
};
const getNewPageTemplate = async () => {
	const { getAvailablePageTemplates } = resolveSelect( STORE_KEY );
	const availableTemplates = await getAvailablePageTemplates();
	return (
		( availableTemplates || [] )
			.map( ( templateItem ) => templateItem.value )
			.find(
				( slug ) => slug === 'full-width' || slug === 'kubio-full-width'
			) || ''
	);
};
export const createSiteStructureAndUpdateMenu = async ( {
	localAIData,
	frontPageEntity,
	setMenuItems,
	setCurrentlyGeneratingMessage = _.noop,
	generatingMessage = __( 'Generating site structure', 'kubio' ),
	theme,
	importDesignIndex,
	blogPageEntity,
	addBlogToMenu = false,
} = {} ) => {
	const innerPagesGenerated = [];

	const {
		siteContext,
		isFrontPage = false,
		isRegenerate = false,
		isMultiPage = false,
	} = localAIData;

	const newPageTemplate = await getNewPageTemplate();
	const { saveEntityRecord } = rootDispatch( 'core' );
	if ( isFrontPage && ! isRegenerate ) {
		if ( isMultiPage ) {
			setCurrentlyGeneratingMessage( generatingMessage );

			const additionalPages = await generateSiteStructure( {
				siteContext: _.omit( siteContext, 'otherPages' ),
				theme,
				importDesignIndex,
			} );

			if ( additionalPages.length ) {
				for ( const additionalPageTitle of additionalPages ) {
					innerPagesGenerated.push(
						await saveEntityRecord( 'postType', 'page', {
							title: additionalPageTitle,
							status: 'publish',
							template: newPageTemplate,
						} )
					);
				}
			}

			const newMenuItemsEntities = [
				frontPageEntity,
				...innerPagesGenerated,
				addBlogToMenu ? blogPageEntity : false,
			].filter( Boolean );

			if ( newMenuItemsEntities.length ) {
				const itemInitialData = generateItemInitialData();
				const nextMenuItems = newMenuItemsEntities.map(
					( entity, index ) => {
						return {
							...itemInitialData,
							id: itemInitialData.id - index,
							type: 'post_type',
							object: 'page',
							objectId: entity.id,
							label: entity.title.rendered,
							order: index + 1,
						};
					}
				);
				setMenuItems( nextMenuItems );
			}
		}
	}

	return _.uniq(
		[ ...( siteContext.otherPages || [] ), ...innerPagesGenerated ],
		'id'
	).map( ( page ) => ( {
		id: page.id,
		title: _.isString( page.title ) ? page.title : page.title.rendered,
	} ) );
};
