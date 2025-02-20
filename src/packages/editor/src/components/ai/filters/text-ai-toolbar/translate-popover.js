import { getContentLanguages, changeTextPrompt, useAIData } from '@kubio/ai';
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

import { language as languageIcon } from '@wordpress/icons';
import { map } from 'lodash';
import { CustomLabel } from './prompt-popover';

const popularLanguages = [
	'en_US',
	'es_ES',
	'de_DE',
	'fr_FR',
	'en_GB',
	'ja_JP',
];

const TranslatePopover = ( {
	dataHelper,
	onClose,
	anchor,
	isGenerating,
	setIsGenerating,
} ) => {
	const [ language, setLanguage ] = useState( 'en_US' );

	const [ { pageTitle, siteContext, pageContext } ] = useAIData();

	const languageOptions = useMemo( () => {
		const availableLanguages = map(
			getContentLanguages(),
			( label, value ) => ( {
				label,
				value,
			} )
		);

		return [
			{
				items: availableLanguages
					.filter( ( lang ) =>
						popularLanguages.includes( lang.value )
					)
					.sort(
						( a, b ) =>
							popularLanguages.indexOf( a.value ) -
							popularLanguages.indexOf( b.value )
					),
			},
			{
				items: availableLanguages.filter(
					( lang ) => ! popularLanguages.includes( lang.value )
				),
			},
		];
	}, [] );

	const onClick = useCallback( async () => {
		setIsGenerating( true );
		onClose();
		try {
			const content = await changeTextPrompt( {
				pageTitle,
				siteContext,
				pageContext,
				promptData: language,
				text: dataHelper.getAttribute( 'content', '' ),
				type: 'translate',
			} );

			dataHelper.setAttribute( 'content', content );
		} catch ( e ) {}

		setIsGenerating( false );
	}, [
		dataHelper,
		language,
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
				<FlexBlock expanded={ true }>
					<GutentagSelectControl
						label={
							<CustomLabel
								icon={ languageIcon }
								title={ __( 'Translate', 'kubio' ) }
								subtitle={ __(
									'In which language would you like to translate this text?',
									'kubio'
								) }
							/>
						}
						value={ language }
						onChange={ setLanguage }
						inlineLabel={ false }
						options={ languageOptions }
					/>
				</FlexBlock>
				<Button
					className={ 'kubio-ai-button' }
					onClick={ onClick }
					isBusy={ isGenerating }
				>
					{ __( 'Translate', 'kubio' ) }
				</Button>
			</Flex>
		</Popover>
	);
};

export { TranslatePopover };
