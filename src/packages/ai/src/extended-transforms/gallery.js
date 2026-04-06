import _, { get, set } from 'lodash';
import { searchImages } from '../api';
import { Log } from '@kubio/log';
import { sprintf } from '@wordpress/i18n';
import {
	getFromGenerationSession,
	setInGenerationSession,
} from '../generation-session';
import { getIsValidUrl, getIsBlackWizardOnboarding } from '@kubio/utils';
import {
	getAiOnboardingCachedImageUrl,
	setAiOnboardingCachedImage,
} from '../onboarding-used-images-in-generation';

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
			const sectionAnchor = _.get( sectionTemplate, [ 1, 'anchor' ] );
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

			const cacheKey = `gallery-${ query.toLowerCase() }`;

			const onUpdateGalleryImages = ( remoteImages ) => {
				const imagesUrls = [];
				const imagesData = [];
				for ( let i = 0; i < images.length; i++ ) {
					const item = remoteImages[ i % remoteImages.length ]; // using module we ensure we cover all images, even the response is shorter than images length

					imagesData.push( {
						alt: '' /* item.alt -  too much irrelevant text */,
						caption: sprintf( captionPlaceholder, i + 1 ),
						id: 0,
						url: item.url,
					} );

					imagesUrls.push( item.url );
				}

				set(
					sectionTemplate,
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

				return imagesUrls;
			};
			let aiOnboardingImagesUrls;
			if ( top.isInitialBlackWizardOnboardingGenerating ) {
				aiOnboardingImagesUrls = await getAiOnboardingCachedImageUrl( {
					anchor: sectionAnchor,
					blockPath: elementStructure.path,
					attributePath: elementStructure.attributePath,
				} );
			}

			//check for cached images from ai onboarding. If they are not present skip
			if ( ! _.isEmpty( aiOnboardingImagesUrls ) ) {
				//the function expects array of url
				const galleryData = aiOnboardingImagesUrls.map( ( url ) => {
					return {
						url,
					};
				} );
				onUpdateGalleryImages( galleryData );

				return;
			}

			//This is usefull for the onboarding black wizard flow to save the gallery images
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

			const imagesUrls = onUpdateGalleryImages( response.items );
			const structureElementCategory =
				elementStructure?.columnContext?.sectionCategory;
			if ( top.isInitialBlackWizardOnboardingGenerating ) {
				setAiOnboardingCachedImage( {
					anchor: sectionAnchor,
					blockPath: elementStructure.path,
					attributePath: elementStructure.attributePath,
					sectionCategory: structureElementCategory,
					url: imagesUrls,
				} );
			}
		} catch ( e ) {
			Log.error( e );
		}
	},
};
