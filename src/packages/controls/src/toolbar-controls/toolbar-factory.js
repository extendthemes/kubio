import {
	useIsBlockPreview,
	useKubioBlockContext,
	useRootElementContext,
} from '@kubio/core';
import {
	BlockControls,
	store as blockEditorStore,
	useBlockEditContext,
} from '@wordpress/block-editor';
import { withFilters } from '@wordpress/components';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { AnchorRefProvider } from './toolbar-popover';
import { ToolbarFiltersEffectsControl } from './filters-effects-control';
import {
	ToolbarRegionSlots,
	ToolbarTrailingRegionSlots,
} from './toolbar-regions';

const ToolbarExtraControls = withFilters( 'kubio.ExtraToolbarControl' )(
	() => null
);

/**
 * @typedef {import('@kubio/core').ColibriHelper} ColibriHelper
 */

/**
 * @typedef {Object} KubioToolbarProps
 * @property {ColibriHelper} dataHelper   - Kubio data helper instance providing
 *                                        access to block data and utilities
 * @property {boolean}       hasSelection - Whether there is an active text selection
 *                                        in the block
 */

const withKubioExtendedToolbar = ( { anchorMode = 'auto' } = {} ) =>
	createHigherOrderComponent( ( OriginalToolbar ) => {
		return ( props ) => {
			const isBlockPreview = useIsBlockPreview();
			const { isSelected, name, clientId } = useBlockEditContext();
			const showToolbar = isSelected;
			const { dataHelper } = useKubioBlockContext();

			const hasSelection = useSelect(
				( select ) => {
					if ( ! isSelected ) {
						return false;
					}

					if ( ! isSelected ) {
						return false;
					}

					const { getSelectionStart, getSelectionEnd } =
						select( blockEditorStore );

					const selectionStart = getSelectionStart();
					const selectionEnd = getSelectionEnd();

					const unset =
						selectionStart.offset === undefined ||
						selectionEnd.offset === undefined;
					if ( unset ) {
						return false;
					}

					return (
						Math.abs(
							selectionStart.offset - selectionEnd.offset
						) > 0
					);
				},
				[ isSelected ]
			);

			const [ container, setContainer ] = useState( null );
			const rootElement = useRootElementContext();

			useEffect( () => {
				if ( ! rootElement || ! showToolbar || isBlockPreview ) {
					return;
				}

				const blockEl = rootElement.querySelector(
					`[data-block="${ dataHelper.clientId }"]`
				);
				if ( blockEl ) {
					setContainer( blockEl );
				}

				// add observer to check if the blockEl is removed from DOM to update the containerRef and
				// to check if the block is added back to DOM to update the containerRef
				const observer = new MutationObserver( ( mutationsList ) => {
					for ( const mutation of mutationsList ) {
						if ( mutation.type === 'childList' ) {
							let wasModified = false;
							let payload = null;

							mutation.removedNodes.forEach( ( removedNode ) => {
								if ( wasModified ) {
									return;
								}

								if ( removedNode === container ) {
									wasModified = true;
									payload = null;
								}
							} );

							mutation.addedNodes.forEach( ( addedNode ) => {
								if ( wasModified && payload ) {
									return;
								}

								let nextBlockEl = null;

								if (
									addedNode.getAttribute &&
									addedNode.getAttribute( 'data-block' ) ===
										dataHelper.clientId
								) {
									nextBlockEl = addedNode;
								}

								if (
									! nextBlockEl &&
									addedNode.querySelector
								) {
									nextBlockEl = addedNode.querySelector(
										`[data-block="${ dataHelper.clientId }"]`
									);
								}

								if ( nextBlockEl ) {
									wasModified = true;
									payload = nextBlockEl;
								}
							} );

							if ( wasModified ) {
								setContainer( payload );
							}
						}
					}
				} );

				observer.observe( rootElement, {
					childList: true,
					subtree: true,
				} );

				return () => {
					observer.disconnect();
				};
			}, [
				container,
				dataHelper.clientId,
				isBlockPreview,
				rootElement,
				showToolbar,
			] );

			if ( ! showToolbar || isBlockPreview ) {
				return null;
			}

			return (
				<AnchorRefProvider
					anchorRef={ { current: container } }
					anchorMode={ anchorMode }
				>
					<BlockControls>
						{ /* the regions, in the toolbar order; the toolbar fills them with ToolbarRegion */ }
						<ToolbarRegionSlots />
						<OriginalToolbar
							{ ...props }
							dataHelper={ dataHelper }
							hasSelection={ hasSelection }
							name={ name }
							clientId={ clientId }
						/>
						{ /* every block with the Filters and effects group gets its button, after the block's own styling */ }
						<ToolbarFiltersEffectsControl
							name={ name }
							dataHelper={ dataHelper }
						/>
					</BlockControls>
					<BlockControls group="other">
						{ /* the styling region comes after the rich text formats, then the injected extras */ }
						<ToolbarTrailingRegionSlots />
						<ToolbarExtraControls
							dataHelper={ dataHelper }
							hasSelection={ hasSelection }
						/>
					</BlockControls>
				</AnchorRefProvider>
			);
		};
	}, 'withKubioExtendedToolbar' );

/**
 * Factory function that wraps a Toolbar component with Kubio-specific functionality.
 * The wrapped component will receive additional props:
 * - dataHelper: ColibriHelper instance for accessing block data
 * - hasSelection: boolean indicating if there's an active text selection
 *
 * @param {import('react').ComponentType<KubioToolbarProps>} Toolbar            - The toolbar
 *                                                                              component to be wrapped
 * @param {Object}                                           options
 * @param {'auto'|'trigger'|'block'}                         options.anchorMode where the toolbar popovers open: auto
 *                                                                              ( above the trigger, else under the block, else under the trigger ),
 *                                                                              at the trigger, or next to the block
 * @return {import('react').ComponentType} The enhanced toolbar component with
 *   Kubio context and features
 */
export const toolbarFactory = ( Toolbar, options ) => {
	return compose( withKubioExtendedToolbar( options ) )( Toolbar );
};

/**
 * The toolbar of a block that is always large ( section, row, hero, slider ): its popovers open under the trigger
 * ( the toolbar button ), the block stays mostly visible.
 *
 * @param {import('react').ComponentType<KubioToolbarProps>} Toolbar The toolbar component to be wrapped
 * @return {import('react').ComponentType} The enhanced toolbar component
 */
export const triggerAnchoredToolbarFactory = ( Toolbar ) =>
	toolbarFactory( Toolbar, { anchorMode: 'trigger' } );
