import _ from 'lodash';
import { addProTagToItems } from '@kubio/pro';
import { __ } from '@wordpress/i18n';

const urlPrefix = '';

const linkOpenValues = {
	SAME_WINDOW: 'sameWindow',
	NEW_WINDOW: 'newWindow',
	LIGHT_BOX: 'lightbox',
};

let linkOpenOptions = [
	{ label: __( 'Same window', 'kubio' ), value: linkOpenValues.SAME_WINDOW },
	{ label: __( 'New window', 'kubio' ), value: linkOpenValues.NEW_WINDOW },
	{ label: __( 'Lightbox', 'kubio' ), value: linkOpenValues.LIGHT_BOX },
];

linkOpenOptions = addProTagToItems( linkOpenOptions, [
	linkOpenValues.SAME_WINDOW,
	linkOpenValues.NEW_WINDOW,
] );

const linkOpen = {
	values: linkOpenValues,
	options: linkOpenOptions,
};

const lightboxMediaValues = {
	AUTO: '',
	IFRAME: 'iframe',
	IMAGE: 'image',
	VIDEO: 'video',
};

const lightboxMediaOptions = [
	{ label: __( 'Auto', 'kubio' ), value: lightboxMediaValues.AUTO },
	{ label: __( 'Iframe', 'kubio' ), value: lightboxMediaValues.IFRAME },
	{ label: __( 'Image', 'kubio' ), value: lightboxMediaValues.IMAGE },
	{ label: __( 'Video', 'kubio' ), value: lightboxMediaValues.VIDEO },
];

const lightboxMedia = {
	values: lightboxMediaValues,
	options: lightboxMediaOptions,
};

const defaultValue = {
	value: '',
	typeOpenLink: 'sameWindow',
	lightboxGroup: undefined,
	noFollow: false,
	lightboxMedia: lightboxMediaValues.AUTO,
};

const getLinkAttributes = function ( linkObject ) {
	const mergedLinkObject = _.merge( {}, defaultValue, linkObject );
	const linkAttributes = {
		href: null,
		target: null,
		rel: null,
		'data-kubio-component': null,
	};
	if ( mergedLinkObject ) {
		linkAttributes.href = mergedLinkObject.value;

		// //temporary fix to disable links inside editor
		// if (mergedLinkObject.value) {
		// 	linkAttributes.href = '';
		// }
		//don't add link attributes in editor besides the href
		if ( mergedLinkObject.typeOpenLink === 'sameWindow' ) {
			linkAttributes.target = null;
		}
		if ( mergedLinkObject.typeOpenLink === 'newWindow' ) {
			linkAttributes.target = '_blank';
		}

		//disable lightbox in editor
		// if (mergedLinkObject.typeOpenLink === 'lightbox') {
		// 	linkAttributes['data-default-type'] = getLightboxMediaValue(
		// 		mergedLinkObject.lightboxMedia
		// 	);
		//
		// 	//disable in editor
		// 	// eslint-disable-next-line no-restricted-syntax
		// 	// linkAttributes['data-fancybox'] = Math.random();
		// }
		if ( mergedLinkObject.noFollow ) {
			linkAttributes.rel = 'nofollow';
		}
	}

	// An empty link is not valid but it also triggers weird behaviour in color inheritance with the :visited.
	if ( linkAttributes.href === '' ) {
		delete linkAttributes.href;
	}

	return linkAttributes;
};

const targetAttributeToOption = ( attribute ) => {
	switch ( attribute ) {
		case '_blank':
			return 'newWindow';
		case 'sameWindow':
			return null;
		default:
			return undefined;
	}
};
const hrefIsNotEmpty = function ( href ) {
	return href && href.trim() !== urlPrefix;
};
export { getLinkAttributes, hrefIsNotEmpty };
export default {
	defaultValue,
	linkOpen,
	urlPrefix,
	getLinkAttributes,
	targetAttributeToOption,
	lightboxMedia,
};
