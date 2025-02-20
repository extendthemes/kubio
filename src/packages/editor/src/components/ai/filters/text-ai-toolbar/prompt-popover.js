import { prompt, useAIData } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { TextareaControl } from '@kubio/controls';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Popover,
} from '@wordpress/components';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { Icon } from '@wordpress/icons';
import { TextAiRegenerate } from '@kubio/icons';

const { HEADING } = getNamesOfBlocks();

const CustomLabel = ( { title, subtitle, icon } ) => {
	return (
		<Flex
			className={ 'text-ai-custom-label' }
			direction={ 'column' }
			gap={ 1.5 }
			expanded
		>
			<Flex justify={ 'flex-start' }>
				<Icon
					icon={ icon }
					className={ 'text-ai-custom-label__icon' }
				/>
				<span className={ 'text-ai-custom-label__title' }>
					{ title }
				</span>
			</Flex>
			<span className={ 'text-ai-custom-label__subtitle' }>
				{ subtitle }
			</span>
		</Flex>
	);
};

const PromptPopover = ( {
	dataHelper,
	onClose,
	anchor,
	isGenerating,
	setIsGenerating,
} ) => {
	const [ input, setInput ] = useState( '' );

	const [ { pageTitle, siteContext, pageContext } ] = useAIData();

	const onClick = useCallback( async () => {
		setIsGenerating( true );
		onClose();
		try {
			const content = await prompt( {
				pageTitle,
				siteContext,
				pageContext,
				prompt: input,
				originalContent: dataHelper.getAttribute( 'content', '' ),
				short: dataHelper.block.name === HEADING,
			} );

			dataHelper.setAttribute( 'content', content );
		} catch ( e ) {}

		setIsGenerating( false );
	}, [
		dataHelper,
		input,
		onClose,
		pageContext,
		pageTitle,
		setIsGenerating,
		siteContext,
	] );

	return (
		<Popover
			className="kubio-options-popover kubio-text-ai-popover"
			anchor={ anchor }
			onClose={ onClose }
			offset={ 15 }
		>
			<Flex direction={ 'column' } align="end" gap={ 3.75 }>
				<FlexBlock>
					<TextareaControl
						className={ 'kubio-ai-block-prompt-textarea' }
						value={ input }
						onChange={ setInput }
						label={
							<CustomLabel
								icon={ TextAiRegenerate }
								title={ __( 'Regenerate', 'kubio' ) }
								subtitle={ __(
									'Write a new prompt and let the AI generate the content for you',
									'kubio'
								) }
							/>
						}
						cols={ 60 }
						rows={ 4 }
					/>
				</FlexBlock>
				<FlexItem>
					<Button
						className={ 'kubio-ai-button' }
						onClick={ onClick }
						isBusy={ isGenerating }
					>
						{ __( 'Regenerate', 'kubio' ) }
					</Button>
				</FlexItem>
			</Flex>
		</Popover>
	);
};

export { PromptPopover, CustomLabel };
