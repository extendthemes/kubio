import { processContent, useAIData } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { KubioAI, TextAiRegenerate } from '@kubio/icons';
import { Log } from '@kubio/log';
import { ToolbarButton, ToolbarDropdownMenu } from '@wordpress/components';
import { STORE_KEY } from '@kubio/constants';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { bug, handle, language, lineSolid, megaphone } from '@wordpress/icons';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { useIsBlockGenerating } from '../../hooks/use-is-block-generating';
import { PromptPopover } from './prompt-popover';
import { ToneChangePopover } from './tone-change-popover';
import { TranslatePopover } from './translate-popover';

const { HEADING, TEXT } = getNamesOfBlocks();
const supportedBlocks = [ HEADING, TEXT ];

const options = [
	{
		icon: lineSolid,
		title: __( 'Make shorter', 'kubio' ),
		action: 'shorten',
	},
	{
		icon: handle,
		title: __( 'Make longer', 'kubio' ),
		action: 'lengthen',
	},
	{
		icon: bug,
		title: __( 'Fix spelling & grammar', 'kubio' ),
		action: 'fix',
	},
	{
		icon: TextAiRegenerate,
		title: __( 'Regenerate', 'kubio' ),
		action: 'prompt',
	},
	{
		icon: language,
		// translators: translate into another language: the AI toolbar action on the selected text, and the WPML button for the page
		title: __( 'Translate', 'kubio' ),
		action: 'translate',
	},
	{
		icon: megaphone,
		title: __( 'Change tone', 'kubio' ),
		action: 'change-tone',
	},
];

const AIWrapper = ( { dataHelper } ) => {
	const { blockName: name, clientId } = dataHelper;
	const [ isGenerating, setIsGenerating ] = useIsBlockGenerating( clientId );
	const [ { pageContext, siteContext, pageTitle } ] = useAIData();
	const anchor = useRef();

	const tag = name === TEXT ? 'p' : `h${ dataHelper.getProp( 'level', 2 ) }`;

	const [ isPromptPopoverOpen, setIsPromptPopoverOpen ] = useState( false );
	const [ isTranslatePopoverOpen, setIsTranslatePopoverOpen ] =
		useState( false );
	const [ isToneChangePopoverOpen, setIsToneChangePopoverOpen ] =
		useState( false );

	const [ aiSetupModal, aiSetup, isAIConnected ] = useIsAISetupComplete();

	const onClick = useCallback(
		async ( item ) => {
			const { action } = item;

			if ( isGenerating ) {
				return;
			}

			setIsGenerating( true );

			switch ( action ) {
				case 'shorten':
				case 'lengthen':
				case 'fix':
					try {
						const nextContent = await processContent( {
							pageContext,
							siteContext,
							pageTitle,
							content: dataHelper.getAttribute( 'content', '' ),
							action,
							extras: {
								tag,
							},
						} );
						dataHelper.setAttribute( 'content', nextContent );
					} catch ( e ) {
						Log.error( `process-text: ${ action }`, e );
					}
					break;
				case 'prompt':
					setIsPromptPopoverOpen( true );
					break;

				case 'translate':
					setIsTranslatePopoverOpen( true );
					break;

				case 'change-tone':
					setIsToneChangePopoverOpen( true );
					break;
			}

			setIsGenerating( false );
		},
		[
			dataHelper,
			isGenerating,
			pageContext,
			pageTitle,
			setIsGenerating,
			siteContext,
			tag,
		]
	);

	return (
		<>
			{ aiSetupModal }
			{ ! isAIConnected && (
				<ToolbarButton
					ref={ anchor }
					icon={ KubioAI }
					className="kubio-ai-toolbar-button"
					label={ __( 'Kubio AI', 'kubio' ) }
					onClick={ aiSetup }
				/>
			) }
			{ isAIConnected && (
				<ToolbarDropdownMenu
					ref={ anchor }
					icon={ KubioAI }
					label={ __( 'Kubio AI', 'kubio' ) }
					controls={ options.map( ( item ) => ( {
						...item,
						onClick: () => onClick( item ),
					} ) ) }
					popoverProps={ {
						className: 'kubio-toolbar-text-ai__popover',
					} }
					toggleProps={ {
						className: 'kubio-ai-toolbar-button',
						isPressed: isPromptPopoverOpen,
					} }
					isDisabled={ isGenerating }
				/>
			) }

			{ isPromptPopoverOpen && (
				<PromptPopover
					anchor={ anchor.current }
					onClose={ () => setIsPromptPopoverOpen( false ) }
					dataHelper={ dataHelper }
					isGenerating={ isGenerating }
					setIsGenerating={ setIsGenerating }
				/>
			) }

			{ isTranslatePopoverOpen && (
				<TranslatePopover
					anchor={ anchor.current }
					onClose={ () => setIsTranslatePopoverOpen( false ) }
					dataHelper={ dataHelper }
					isGenerating={ isGenerating }
					setIsGenerating={ setIsGenerating }
				/>
			) }

			{ isToneChangePopoverOpen && (
				<ToneChangePopover
					anchor={ anchor.current }
					onClose={ () => setIsToneChangePopoverOpen( false ) }
					dataHelper={ dataHelper }
					isGenerating={ isGenerating }
					setIsGenerating={ setIsGenerating }
				/>
			) }
		</>
	);
};

const withToolbarControls = createHigherOrderComponent(
	( OtherExtras ) => ( props ) => {
		const { dataHelper } = props;

		// the "Kubio AI capabilities" switch hides the button
		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		if (
			isAIEnabled &&
			supportedBlocks.includes( dataHelper?.blockName )
		) {
			return (
				<>
					<AIWrapper { ...props } />
					<OtherExtras { ...props } />
				</>
			);
		}
		return <OtherExtras { ...props } />;
	},
	'withKubioAIToolbarControls'
);

addFilter(
	'kubio.ExtraToolbarControl',
	'kubio/ai/with-text-ai-toolbar-controls',
	withToolbarControls
);
