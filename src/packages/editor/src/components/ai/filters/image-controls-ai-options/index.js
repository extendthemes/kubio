import { useKubioBlockContext } from '@kubio/core';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useCallback } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { useIsBlockGenerating } from '../../hooks/use-is-block-generating';
import { PromptPopover } from './prompt-popover';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import './image-toolbar';
import { get, set } from 'lodash';

const withAIImageControls = createHigherOrderComponent(
	( MediaPicker ) => ( props ) => {
		const { dataHelper } = useKubioBlockContext();
		if ( ! dataHelper ) {
			return <MediaPicker { ...props } />;
		}

		const initialPrompt =
			get( dataHelper, [ 'localData', 'kubioAI', 'imageTerms' ] ) || '';

		const [ isGenerating, setIsGenerating ] = useIsBlockGenerating(
			dataHelper.clientId
		);
		const secondaryButton = useCallback(
			( { url: currentURL, type, onChange } ) => {
				if ( type !== 'image' ) {
					return <></>;
				}

				const onURLChange = ( value, prompt = '' ) => {
					onChange( {
						url: value,
						id: '',
						caption: prompt,
					} );
					// set the new prompt
					set(
						dataHelper,
						[ 'localData', 'kubioAI', 'imageTerms' ],
						prompt
					);
				};

				return (
					<PromptPopover
						isGenerating={ isGenerating }
						setIsGenerating={ setIsGenerating }
						initialImage={ currentURL }
						onChange={ onURLChange }
						initialPrompt={ initialPrompt }
					/>
				);
			},
			[ isGenerating, setIsGenerating, initialPrompt, dataHelper ]
		);

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		const hideAIImageButton = props.hideAIImageButton || false;

		return (
			<MediaPicker
				{ ...props }
				secondaryButton={
					isAIEnabled && ! hideAIImageButton
						? secondaryButton
						: undefined
				}
			/>
		);
	},
	'withAIImageControls'
);

addFilter(
	'kubio.control.media-picker',
	'kubio/control/ai-media-picker',
	withAIImageControls,
	4
);
