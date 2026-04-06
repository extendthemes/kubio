import _ from 'lodash';

import { getPreviewElementByModelId, walkBlocks } from '@kubio/utils';

import { getIsValidUrlForGeneratedSitesEditor } from '../utils';
import { useKubioNotices } from '@kubio/core';

const useOnValidateContentBeforeSave = () => {
	const { createErrorNotice, createSuccessNotice } = useKubioNotices();

	const getInvalidBlockAndMessage = ( sections ) => {
		let invalidBlockAndMessage = null;
		sections.forEach( ( sectionBlock ) => {
			walkBlocks( sectionBlock, async ( block ) => {
				//if found the first invalid block
				if ( invalidBlockAndMessage ) {
					return;
				}
				let invalidUrl = false;

				_.eachDeep(
					block.attributes,
					( value, key, parentValue ) => {
						if ( invalidUrl ) {
							return;
						}
						if ( typeof key === 'string' && key === 'url' ) {
							const isValidUrl =
								getIsValidUrlForGeneratedSitesEditor( value );
							if ( ! isValidUrl ) {
								invalidUrl = value;
							}
						}
					},
					{ leavesOnly: true }
				);

				if ( invalidUrl ) {
					const sectionAnchor = sectionBlock?.attributes?.anchor;
					invalidBlockAndMessage = {
						block,
						message: `The section with id: ${ sectionAnchor } has invalid url (${ invalidUrl }), only images from pexels are allowed`,
					};
				}
			} );
		} );
		return invalidBlockAndMessage;
	};

	const nofityUserOfError = ( message ) => {
		createErrorNotice( message );
	};
	const scrollToBlockAndTriggerPopupAnimation = ( block ) => {
		const clientId = block?.clientId;
		if ( ! clientId ) {
			return;
		}
		const iframe = document.querySelector( '#kubio-iframe-holder iframe' );
		const iframeDocument = iframe?.contentDocument;
		if ( ! iframeDocument ) {
			return;
		}
		const node = getPreviewElementByModelId( clientId, iframeDocument );
		if ( ! node ) {
			return;
		}
		node.scrollIntoView( {
			behavior: 'smooth',
			block: 'center',
		} );
		const animationClass =
			'kubio-ai-genereted-sites-editor-block-with-error-animation';
		node.classList.add( animationClass );

		setTimeout( () => {
			node?.classList?.remove?.( animationClass );
		}, 10000 );
	};
	const scrollToBlockAntNotifyUserOfError = ( { block, message } = {} ) => {
		scrollToBlockAndTriggerPopupAnimation( block );
		nofityUserOfError( message );
	};
	const getContentIsValidAndNotifyUserIfNot = ( {
		contentSectionsBlocks,
		frontHeaderBlocks,
		innerHeaderBlocks,
	} ) => {
		if ( _.isEmpty( contentSectionsBlocks ) ) {
			createErrorNotice( 'Could not save, missing content blocks' );
			return false;
		}
		if ( _.isEmpty( frontHeaderBlocks ) ) {
			createErrorNotice( 'Could not save, missing front header blocks' );
			return false;
		}

		if ( _.isEmpty( innerHeaderBlocks ) ) {
			createErrorNotice( 'Could not save, missing inner header blocks' );
			return false;
		}

		const blocks = [
			...( contentSectionsBlocks || [] ),
			...( frontHeaderBlocks || [] ),
			...( innerHeaderBlocks || [] ),
		];
		const invalidBlockAndMessage = getInvalidBlockAndMessage( blocks );
		if ( ! _.isEmpty( invalidBlockAndMessage ) ) {
			scrollToBlockAntNotifyUserOfError( invalidBlockAndMessage );
			return false;
		}
		return true;
	};
	return {
		getContentIsValidAndNotifyUserIfNot,
	};
};

export { useOnValidateContentBeforeSave };
