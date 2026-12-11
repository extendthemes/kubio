import { useSelect } from '@wordpress/data';

/**
 * Whether the block is in a button action's page ( the button's "Edit design": the contact form / booking section,
 * shown over the canvas as the button's controlled inner blocks ). That section belongs to its page, not to the
 * current one, so the section tools that act on the current page ( swap, AI, the cog ) stay off there.
 *
 * @param {string} clientId The block's client id.
 * @return {boolean} True inside a button action's page.
 */
export const useIsInButtonActionPage = ( clientId ) =>
	useSelect(
		( select ) => {
			const { getBlockParentsByBlockName } =
				select( 'core/block-editor' );
			return (
				!! clientId &&
				getBlockParentsByBlockName( clientId, 'kubio/button' ).length >
					0
			);
		},
		[ clientId ]
	);
