import { useKubioNotices } from '@kubio/core';
import _, { isEmpty } from 'lodash';
import {
	getCleanBlock,
	registerPattern,
	registerPreset,
	walkBlocks,
} from '@kubio/utils';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { getGetTemplatePartBlocks, isPro } from './utils';
import { ScreenshotControl } from './screenshot-control';
import { CategoryControl } from './category-control';
import { PresetNameControl } from './preset-name-control';
import { usePresetModalContext } from './use-preset-modal-context';
import { ValidationMessages } from './validation-messages';
import { memo } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';

const AddModalContent = memo( () => {
	const { createErrorNotice, createSuccessNotice } = useKubioNotices();
	let {
		state,
		currentBlockPreview,
		templatePartEntity,
		isTemplatePart,
		onClose,
		globalPresetData,
		apiData,
		blocksForInserter,
	} = usePresetModalContext();

	const saveDisabled =
		apiData.status !== 'connected' ||
		isEmpty( state.screenshot ) ||
		isEmpty( state.name ) ||
		! state.isValid;

	const onSaveClick = ( event ) => {
		event.target.classList.add( 'is-busy' );
		currentBlockPreview = _.cloneDeep( currentBlockPreview );
		walkBlocks( currentBlockPreview, ( block ) => {
			return applyFilters( 'kubio.savePresetInCloud.beforeSave', block );
		} );
		if ( isTemplatePart ) {
			currentBlockPreview.innerBlocks =
				getGetTemplatePartBlocks( templatePartEntity );
		}
		const cleanBlock = getCleanBlock( currentBlockPreview, {
			removeKubioIds: false,
		} );

		apiFetch( {
			path: '/kubio/v1/snippet',
			method: 'POST',
			data: {
				name: state.name,
				snippet: cleanBlock,
				category: state.category,
				is_pro: isPro( cleanBlock ),
				screenshot: state.screenshot,
				globalData: globalPresetData,
			},
		} )
			.then( ( res ) => {
				const snippetResponse = res?.data;

				if ( snippetResponse.status === 'success' ) {
					createSuccessNotice(
						sprintf(
							// translators: %s - the name of the item that was saved ( a block preset, a page )
							__( '%s saved successfully!', 'kubio' ),
							state.name
						)
					);

					const snippet = snippetResponse.body;
					const snippetBlock = snippet?.component;
					if ( blocksForInserter.includes( snippetBlock ) ) {
						registerPattern( snippet );
					} else {
						registerPreset( snippet );
					}

					onClose();
				} else {
					createErrorNotice(
						sprintf(
							// translators: %s - the name of the item that was not saved ( a block preset, a page )
							__(
								'An error occurred. %s was not saved!',
								'kubio'
							),
							state.name
						)
					);
				}
			} )
			.catch( ( e ) => {
				// eslint-disable-next-line no-console
				console.error( e );
				createErrorNotice(
					sprintf(
						// translators: %s - the name of the item that was not saved ( a block preset, a page )
						__( 'An error occurred. %s was not saved!', 'kubio' ),
						state.name
					)
				);
			} );
	};
	return (
		<>
			<ValidationMessages />
			<PresetNameControl />
			<CategoryControl />
			<ScreenshotControl />
			<div
				className={
					'kubio-save-snippet-popup__option d-flex justify-content-end'
				}
			>
				<Button
					variant="primary"
					onClick={ onSaveClick }
					disabled={ saveDisabled }
				>
					{ __( 'Save block preset', 'kubio' ) }
				</Button>
			</div>
		</>
	);
} );

export { AddModalContent };
