import { processContent, useAIData } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { useKubioBlockContext } from '@kubio/core';
import { KubioAI } from '@kubio/icons';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarDropdownMenu } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useCallback, useRef, useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { bug, handle, language, lineSolid, megaphone } from '@wordpress/icons';
import { TextAiRegenerate } from '@kubio/icons';
import { useIsBlockGenerating } from '../../hooks/use-is-block-generating';
import { PromptPopover } from './prompt-popover';
import { ToneChangePopover } from './tone-change-popover';
import { TranslatePopover } from './translate-popover';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { AI_IN_PRO } from '@kubio/utils';
import { Log } from '@kubio/log';
import { ProItem, useProModal } from '@kubio/pro';
import classnames from 'classnames';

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
		title: __( 'Translate', 'kubio' ),
		action: 'translate',
	},
	{
		icon: megaphone,
		title: __( 'Change tone', 'kubio' ),
		action: 'change-tone',
	},
];

const AIWrapper = ( { BlockEdit, ...props } ) => {
	const { dataHelper } = useKubioBlockContext();
	const { name, clientId, isSelected } = props;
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
	const toggleRef = useRef();
	const [ ProModal, setShowProModal ] = useProModal();
	return (
		<>
			{ aiSetupModal }
			<BlockControls group="block">
				{ isAIConnected && (
					<>
						<ToolbarDropdownMenu
							ref={ anchor }
							icon={ KubioAI }
							className="kubio-toolbar-text-ai"
							label={ __( 'Kubio AI', 'kubio' ) }
							controls={ options.map( ( item ) => ( {
								...item,
								onClick: () => onClick( item ),
							} ) ) }
							popoverProps={ {
								className: classnames(
									'kubio-toolbar-text-ai__popover',
									{
										'kubio-toolbar-text-ai__popover--hidden':
											AI_IN_PRO,
									}
								),
							} }
							toggleProps={ {
								ref: toggleRef,
								onClick: ( e ) => {
									setShowProModal( true );
								},
							} }
						/>
						{ AI_IN_PRO && isSelected && (
							<ProModal
								anchorRef={ toggleRef.current }
								urlArgs={ {
									source: 'AI',
									content: 'text-ai-toolbar',
								} }
							/>
						) }
					</>
				) }
				{ ! isAIConnected && (
					<ProItem
						isProItem={ AI_IN_PRO }
						tag={ ToolbarButton }
						ref={ anchor }
						icon={ KubioAI }
						className="kubio-toolbar-text-ai kubio-ai-button"
						label={ __( 'Kubio AI', 'kubio' ) }
						onClick={ aiSetup }
					/>
				) }
			</BlockControls>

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

			<BlockEdit { ...props } />
		</>
	);
};

const withToolbarControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const { name } = props;

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		if ( ! isAIEnabled || ! supportedBlocks.includes( name ) ) {
			return <BlockEdit { ...props } />;
		}

		return <AIWrapper BlockEdit={ BlockEdit } { ...props } />;
	},
	'withKubioAIToolbarControls'
);

addFilter(
	'editor.BlockEdit',
	'kubio/ai/with-toolbar-controls',
	withToolbarControls,
	4
);
