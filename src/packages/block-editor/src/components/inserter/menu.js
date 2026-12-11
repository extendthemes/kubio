/**
 * WordPress dependencies
 */
import { VisuallyHidden } from '@wordpress/components';
import { useCallback, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ClassicThemeCreateTemplateModal } from './classic-theme-create-template-modal';
/**
 * Internal dependencies
 */
import { KubioSectionsTagsSlotFill } from '@kubio/utils';
import BlockTypesTab from './block-types-tab';
import useInsertionPoint from './hooks/use-insertion-point';
import InserterSearchForm from './search-form';
import InserterSearchResults from './search-results';
import Tips from './tips';

function InserterMenu( {
	rootClientId,
	clientId,
	isAppender,
	__experimentalInsertionIndex,
	onSelect,
	showInserterHelpPanel,
	showMostUsedBlocks,
	shouldFocusBlock = true,
	shouldSelectBlock = true,
	ownerDocument,
} ) {
	const [ filterValue, setFilterValue ] = useState( '' );

	const [
		destinationRootClientId,
		onInsertBlocks,
		onToggleInsertionPoint,
		createTemplateParams,
	] = useInsertionPoint( {
		rootClientId,
		clientId,
		isAppender,
		insertionIndex: __experimentalInsertionIndex,
		shouldFocusBlock,
		shouldSelectBlock,
		ownerDocument,
	} );

	const onInsert = useCallback(
		( blocks, meta, shouldForceFocusBlock ) => {
			if ( 'undefined' === typeof shouldForceFocusBlock ) {
				shouldForceFocusBlock = true;
			}

			onInsertBlocks( blocks, meta, shouldForceFocusBlock );
			onSelect();
		},
		[ onInsertBlocks, onSelect ]
	);

	const insertionPoint = useRef();

	const onHover = useCallback(
		( item ) => {
			if ( ! rootClientId || insertionPoint.current === item ) {
				return;
			}
			insertionPoint.current = item;
			onToggleInsertionPoint( !! item );
		},
		[ onToggleInsertionPoint, rootClientId ]
	);

	let showBlockDirectory = false;

	const blocksTab = useMemo( () => {
		if ( filterValue ) {
			return (
				<InserterSearchResults
					filterValue={ filterValue }
					onSelect={ onSelect }
					onHover={ onHover }
					rootClientId={ rootClientId }
					clientId={ clientId }
					isAppender={ isAppender }
					showBlockDirectory={ showBlockDirectory }
					shouldFocusBlock={ shouldFocusBlock }
					shouldSelectBlock={ shouldSelectBlock }
				/>
			);
		}

		return (
			<>
				<div className="block-editor-inserter__block-list">
					<BlockTypesTab
						rootClientId={ destinationRootClientId }
						onInsert={ onInsert }
						onHover={ onHover }
						showMostUsedBlocks={ showMostUsedBlocks }
					/>
				</div>
				{ showInserterHelpPanel && (
					<div className="block-editor-inserter__tips">
						<VisuallyHidden as="h2">
							{ __(
								'A tip for using the block editor',
								'kubio'
							) }
						</VisuallyHidden>
						<Tips />
					</div>
				) }
			</>
		);
	}, [
		filterValue,
		destinationRootClientId,
		onInsert,
		onHover,
		showMostUsedBlocks,
		showInserterHelpPanel,
		onSelect,
		rootClientId,
		clientId,
		isAppender,
		showBlockDirectory,
		shouldFocusBlock,
		shouldSelectBlock,
	] );

	const mainAreaRef = useRef();

	const {
		showCreateTemplateModal,
		onCloseTemplateModal,
		onCreateTemplate,
		newTemplateData,
		patternRootClientId,
		...restTemplatePartsParam
	} = createTemplateParams;

	return (
		<div className="block-editor-inserter__menu">
			<div
				className="block-editor-inserter__main-area"
				ref={ mainAreaRef }
			>
				{ /* the following div is necessary to fix the sticky position of the search form */ }
				<div className="block-editor-inserter__content">
					<InserterSearchForm
						onChange={ ( value ) => {
							setFilterValue( value );
						} }
						value={ filterValue }
						label={ __(
							'Search for blocks and patterns',
							'kubio'
						) }
						placeholder={ __( 'Search', 'kubio' ) }
					/>
					<KubioSectionsTagsSlotFill.Slot />
					{ blocksTab }
				</div>
			</div>
			{ showCreateTemplateModal && (
				<ClassicThemeCreateTemplateModal
					area={ patternRootClientId }
					innerBlocks={ newTemplateData }
					onClose={ onCloseTemplateModal }
					onSuccess={ onCreateTemplate }
					{ ...restTemplatePartsParam }
				/>
			) }
			{ /* Disabled preview panel - @Iulian */ }
		</div>
	);
}

export default InserterMenu;
