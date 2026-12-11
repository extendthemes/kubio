import { LinkedNotice } from '@kubio/controls';
import { InspectorControls } from '@wordpress/block-editor';
import {
	getBlockType,
	getUnregisteredTypeHandlerName,
} from '@wordpress/blocks';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { withSelect } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { StyleInspectorControls } from './inspector-controls';
import { KubioInGutenbergTabResponsiveFill } from '../gutenberg-responsive-style-slot-fill';

import { useShowGutenbergResponsiveSlotFill } from '../use-show-gutenberg-responsive-slot-fill';
import { useState, useEffect } from '@wordpress/element';

const BlockInspector = ( {
	blockType,
	selectedBlockClientId,
	selectedBlockName,
	showNoBlockSelectedMessage = true,
} ) => {
	const isSelectedBlockUnregistered =
		selectedBlockName === getUnregisteredTypeHandlerName();

	/*
	 * If the selected block is of an unregistered type, avoid showing it as an actual selection
	 * because we want the user to focus on the unregistered block warning, not block settings.
	 */
	if (
		! blockType ||
		! selectedBlockClientId ||
		isSelectedBlockUnregistered
	) {
		if ( showNoBlockSelectedMessage ) {
			return (
				<span className="block-editor-block-inspector__no-blocks">
					{ __( 'No block selected.', 'kubio' ) }
				</span>
			);
		}
		return null;
	}

	return (
		<div className="block-editor-block-inspector kubio-inspector">
			<StyleInspectorControls.Slot bubblesVirtually />
		</div>
	);
};

const StyleBlockInspector = compose( [
	withSelect( ( select ) => {
		const {
			getSelectedBlockClientId,
			getSelectedBlockCount,
			getBlockName,
		} = select( 'core/block-editor' );
		const { getBlockStyles } = select( 'core/blocks' );
		const selectedBlockClientId = getSelectedBlockClientId();
		const selectedBlockName =
			selectedBlockClientId && getBlockName( selectedBlockClientId );
		const blockType =
			selectedBlockClientId && getBlockType( selectedBlockName );
		const blockStyles =
			selectedBlockClientId && getBlockStyles( selectedBlockName );
		return {
			count: getSelectedBlockCount(),
			hasBlockStyles: blockStyles && blockStyles.length > 0,
			selectedBlockName,
			selectedBlockClientId,
			blockType,
		};
	} ),
] )( BlockInspector );

/**
 *  load the style panel as inspector control blocks outside the kubio editor
 */

const withKubioStyleInspectorOutsideKubioEditor = createHigherOrderComponent(
	( BlockEdit ) => {
		return ( props ) => {
			const { isSelected, name } = props;
			const isKubioBlock = name.startsWith( 'kubio/' );
			if ( ! isKubioBlock ) {
				return <BlockEdit { ...props } />;
			}
			const showResponsiveInspector =
				useShowGutenbergResponsiveSlotFill();
			const InspectorComponentBasedOnResponsive = showResponsiveInspector
				? KubioInGutenbergTabResponsiveFill
				: InspectorControls;
			const [ , setDummyState ] = useState();
			useEffect( () => {
				if ( isSelected && showResponsiveInspector ) {
					// eslint-disable-next-line no-restricted-syntax -- not an id, a new value that forces a re-render
					setDummyState( Math.random() );
				}
			}, [ isSelected ] );

			return (
				<>
					{ isSelected && ! window.isKubioBlockEditor && (
						<InspectorComponentBasedOnResponsive>
							<LinkedNotice { ...props } />
						</InspectorComponentBasedOnResponsive>
					) }
					<BlockEdit { ...props } />
					{ isSelected && ! window.isKubioBlockEditor && (
						<InspectorComponentBasedOnResponsive>
							<StyleBlockInspector />
						</InspectorComponentBasedOnResponsive>
					) }
				</>
			);
		};
	},
	'withKubioStyleInspectorOutsideKubioEditor'
);

// the default editor only: the Kubio editor has its own panels ( the fork's block-editor sets isKubioBlockEditor when it
// loads, before this script ), registered there it wrapped the edit of every block for nothing
if ( ! window.isKubioBlockEditor ) {
	addFilter(
		'editor.BlockEdit',
		'kubio.style-inspector-outside-kubio-editor',
		withKubioStyleInspectorOutsideKubioEditor
	);
}

export { StyleBlockInspector };
