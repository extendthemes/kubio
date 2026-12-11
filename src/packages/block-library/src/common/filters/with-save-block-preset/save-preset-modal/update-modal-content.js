import { useKubioNotices } from '@kubio/core';
import { memo, useCallback, useEffect, useMemo } from '@wordpress/element';
import _, { isEmpty } from 'lodash';
import {
	getCleanBlock,
	registerPattern,
	registerPreset,
	walkBlocks,
} from '@kubio/utils';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';
import { GutentagSelectControl } from '@kubio/controls';
import { Button } from '@wordpress/components';
import { getGetTemplatePartBlocks, isPro } from './utils';
import { PresetNameControl } from './preset-name-control';
import { CategoryControl } from './category-control';
import { ScreenshotControl } from './screenshot-control';
import { ValidationMessages } from './validation-messages';
import { usePresetModalContext } from './use-preset-modal-context';
import { applyFilters } from '@wordpress/hooks';

const UpdateModalContent = memo( () => {
	const { createErrorNotice, createSuccessNotice } = useKubioNotices();
	let {
		state,
		blockName,
		currentBlockPreview,
		templatePartEntity,
		isTemplatePart,
		onClose,
		currentBlockSupportsCategory,
		setState,
		sectionPresets,
		categoryOptions,
		blockPresets,
		globalPresetData,
		apiData,
		blocksForInserter,
	} = usePresetModalContext();

	useEffect( () => {
		const cloudPresetId = _.get(
			currentBlockPreview,
			'attributes.kubioAI.meta.cloudPresetId'
		);
		if ( cloudPresetId ) {
			onPresetChange( parseInt( cloudPresetId ) );
		}
	}, [] );

	const saveDisabled =
		apiData.status !== 'connected' ||
		isEmpty( state.name ) ||
		! state.isValid;

	const getPresetsGroupedByCategory = useCallback( () => {
		const sectionPresetsOptions = sectionPresets.map( ( pattern ) => {
			return {
				label: pattern.title,
				value: pattern.cloudPresetId,
				type: pattern.name,
				categoryCloudId: pattern.categoryCloudId,
			};
		} );
		const groupedCategories = categoryOptions.map(
			( { value: categoryId, label } ) => {
				return {
					label,
					items: sectionPresetsOptions.filter(
						( preset ) => preset.categoryCloudId === categoryId
					),
				};
			}
		);

		return groupedCategories.filter( ( { items } ) => {
			return items.length > 0;
		} );
	}, [ sectionPresets, categoryOptions ] );

	const getPresetsForCurrentBlock = useCallback( () => {
		return blockPresets
			.filter( ( preset ) => {
				return preset.component === blockName;
			} )
			.map( ( preset ) => {
				return {
					label: preset.title,
					value: preset.cloudPresetId,
				};
			} );
	}, [ blockPresets, blockName ] );

	const presetOptions = useMemo( () => {
		return currentBlockSupportsCategory
			? getPresetsGroupedByCategory()
			: getPresetsForCurrentBlock();
	}, [
		currentBlockSupportsCategory,
		getPresetsGroupedByCategory,
		getPresetsForCurrentBlock,
	] );

	const onPresetChange = ( newValue ) => {
		let preset;
		if ( currentBlockSupportsCategory ) {
			preset = sectionPresets.find(
				( i ) => i.cloudPresetId === parseInt( newValue, 10 )
			);
		} else {
			preset = blockPresets.find(
				( i ) => i.cloudPresetId === parseInt( newValue, 10 )
			);
		}

		if ( ! preset ) {
			return;
		}
		const newState = {
			...state,
			name: preset.title,

			selectedPreset: preset.cloudPresetId,
			screenshot: null,
			screenshot_preview: preset.screenshot,
		};

		if ( currentBlockSupportsCategory ) {
			newState.category = preset.categoryCloudId;
		}

		setState( newState );
	};
	const onUpdateClick = ( event ) => {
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
			path: '/kubio/v1/snippet/update',
			method: 'POST',
			data: {
				name: state.name,
				snippet: cleanBlock,
				category: state.category,
				is_pro: isPro( cleanBlock ),
				screenshot: state.screenshot,
				screenshot_preview: state.screenshot_preview,
				id: state.selectedPreset,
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
						registerPattern( snippet, true );
					} else {
						registerPreset( snippet, true );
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

			<GutentagSelectControl
				value={ state.selectedPreset }
				label={ __( 'Update preset', 'kubio' ) }
				className={ 'kubio-save-snippet-popup__option' }
				options={ presetOptions }
				onChange={ onPresetChange }
				withInput={ true }
			/>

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
					onClick={ onUpdateClick }
					disabled={ saveDisabled }
				>
					{ __( 'Update block preset', 'kubio' ) }
				</Button>
			</div>
		</>
	);
} );

export { UpdateModalContent };
