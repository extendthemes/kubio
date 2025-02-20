import _, { get, set } from 'lodash';
import { searchImages } from '../api';
import { Log } from '@kubio/log';
import { sprintf } from '@wordpress/i18n';
import {
	getFromGenerationSession,
	setInGenerationSession,
} from '../generation-session';
import { getIsValidUrl, getIsBlackWizardOnboarding } from '@kubio/utils';

export const galleryTransform = {
	blocks: [ 'kubio/image-gallery' ],
	elements: [ 'gallery' ],
	transform: ( { path, addColumnElement } ) => {
		addColumnElement( {
			name: 'gallery',
			// string or object with the fields returned
			// definition: {
			// 	query:
			// 		'in english, 3 related search keyword phrases, comma-separated',
			// 	caption: 'caption placeholder like "Image %s"',
			// },
			path,
		} );
	},

	setter: async ( sectionTemplate, elementContent, elementStructure ) => {
		const images = get(
			sectionTemplate,
			[ ...elementStructure.path, 2 ],
			[]
		);

		if ( ! images.length ) {
			return;
		}
		try {
			const {
				query = null,
				caption: captionPlaceholder = '',
				color = null,
			} = elementContent || {};

			const showMasonry = get( sectionTemplate, [
				...elementStructure.path,
				1,
				'kubio',
				'props',
				'showMasonry',
			] );
			const previousQueries = getFromGenerationSession(
				'previousQueries',
				new Map()
			);
			let response;

			const cacheKey = `gallery-${ query }`;

			//This is usefull for the onboarding black wizard flow to save the gallery imagesl
			if ( query && previousQueries.has( cacheKey ) ) {
				response = previousQueries.get( cacheKey );
				Log.info( `Using cached image searches for "${ cacheKey }"` );
			} else {
				response = await searchImages( {
					search: query,
					skipOrientation: showMasonry,
					crop: ! showMasonry,
					initialImage: showMasonry
						? undefined
						: get( images[ 0 ], [ 1, 'url' ] ),
					perPage: images.length * 2,
					mediaAttrs: [ 'id' ],
					color,
				} );

				previousQueries.set( cacheKey, response );
				setInGenerationSession( 'previousQueries', previousQueries );
			}
			let validImages = [];

			const isBlackWizardOnboarding = getIsBlackWizardOnboarding();

			//if not black wizard use current result
			if ( ! isBlackWizardOnboarding ) {
				validImages = response.items;

				//for black wizard onboarding we cache the image results so some url may no longer work we must check and only get images that are valid
			} else {
				const possibleItems = _.cloneDeep( response.items );
				// eslint-disable-next-line prettier/prettier
				let hasEnoughValidImages = validImages.length >= images.length;
				while ( ! hasEnoughValidImages && possibleItems.length > 1 ) {
					const item = possibleItems.shift();
					const url = item.url;
					const isValidUrl = await getIsValidUrl( url );
					if ( isValidUrl ) {
						validImages.push( item );
					}
					hasEnoughValidImages = validImages.length >= images.length;
				}
			}

			if ( ! _.isEmpty( validImages ) ) {
				const imagesData = [];
				for ( let i = 0; i < images.length; i++ ) {
					const item = validImages[ i % validImages.length ]; // using module we ensure we cover all images, even the response is shorter than images length

					imagesData.push( {
						alt: '' /* item.alt -  too much irrelevant text */,
						caption: sprintf( captionPlaceholder, i + 1 ),
						id: 0,
						url: item.url,
					} );
				}

				set(
					[ ...elementStructure.path, 1, 'imagesData' ],
					imagesData
				);

				for ( let i = 0; i < images.length; i++ ) {
					const imageAttrsPath = [
						...elementStructure.path,
						2,
						i,
						1,
					];
					const imageAttr = get( sectionTemplate, imageAttrsPath );
					set( sectionTemplate, imageAttrsPath, {
						...imageAttr,
						...imagesData[ i ],
					} );
				}
			}
		} catch ( e ) {
			Log.error( e );
		}
	},
};
