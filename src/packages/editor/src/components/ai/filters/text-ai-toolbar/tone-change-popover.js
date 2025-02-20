import {
	getContentLanguageStyles,
	changeTextPrompt,
	useAIData,
} from '@kubio/ai';
import { GutentagSelectControl } from '@kubio/controls';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Popover,
} from '@wordpress/components';
import { useCallback, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { megaphone } from '@wordpress/icons';
import { map } from 'lodash';
import { CustomLabel } from './prompt-popover';

const ToneChangePopover = ( {
	dataHelper,
	onClose,
	anchor,
	isGenerating,
	setIsGenerating,
} ) => {
	const [ languageStyle, setLanguageStyle ] = useState( 'natural' );

	const [ { pageTitle, siteContext, pageContext } ] = useAIData();

	const languageStyles = useMemo(
		() =>
			map(
				getContentLanguageStyles(),
				( { label, description }, value ) => ( {
					label,
					description,
					value,
				} )
			),
		[]
	);

	const onClick = useCallback( async () => {
		setIsGenerating( true );
		onClose();
		try {
			const content = await changeTextPrompt( {
				pageTitle,
				siteContext,
				pageContext,
				promptData: languageStyle,
				text: dataHelper.getAttribute( 'content', '' ),
				type: 'tone',
			} );

			dataHelper.setAttribute( 'content', content );
		} catch ( e ) {}

		setIsGenerating( false );
	}, [
		dataHelper,
		languageStyle,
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
			<Flex direction={ 'column' } gap={ 3.75 }>
				<FlexBlock>
					<GutentagSelectControl
						label={
							<CustomLabel
								icon={ megaphone }
								title={ __( 'Change tone', 'kubio' ) }
								subtitle={ __(
									'Select the tone you want to rewrite this text.',
									'kubio'
								) }
							/>
						}
						inlineLabel={ false }
						options={ languageStyles }
						value={ languageStyle }
						onChange={ setLanguageStyle }
						itemRenderer={ ( item ) => {
							return (
								<div className="kubio-ai-language-style-select-item">
									<span>{ item.label }</span>
									<span>{ item.description }</span>
								</div>
							);
						} }
					/>
				</FlexBlock>
				<Button
					className={ 'kubio-ai-button' }
					onClick={ onClick }
					isBusy={ isGenerating }
				>
					{ __( 'Rewrite', 'kubio' ) }
				</Button>
			</Flex>
		</Popover>
	);
};

export { ToneChangePopover };
