import { TextareaControl } from '@kubio/controls';
import { KubioAI } from '@kubio/icons';
import { Log } from '@kubio/log';
import { staticAssetURL } from '@kubio/utils';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Icon,
	Modal,
} from '@wordpress/components';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { close } from '@wordpress/icons';
import classnames from 'classnames';
import { useReplaceActions } from './use-replace-callbacks';

const GenerateSectionModal = ( {
	setVisible,
	sectionRef,
	onChangeSection,
	askForSummary = true,
	isNewSection = false,
} ) => {
	const { replaceDesign, replaceContent, dataHelper } = useReplaceActions();
	const [ summary, setSummary ] = useState( () =>
		isNewSection
			? ''
			: dataHelper.getAttribute( 'kubioAI.meta.summary', '' )
	);

	const isGenerating = useRef( false );
	const onGenerate = useCallback(
		async ( nextSummary ) => {
			setVisible( false );
			if ( isGenerating.current ) {
				return;
			}

			try {
				isGenerating.current = true;
				switch ( sectionRef.current?.type ) {
					case 'surprise':
						await replaceDesign( null, {
							summary: nextSummary,
							currentSectionCloudId: dataHelper.getAttribute(
								'kubioAI.meta.cloudPresetId',
								''
							),
						} );
						break;

					case 'regenerate':
						await replaceContent( {
							summary: nextSummary,
						} );
						break;

					case 'hand-pick':
						await sectionRef.current.insert(
							sectionRef.current.pattern,
							nextSummary
						);
						break;
				}
			} catch ( e ) {
				Log.error( 'Generate section modal error', e );
			} finally {
				isGenerating.current = false;
			}
		},
		[ sectionRef, setVisible, replaceDesign, replaceContent ]
	);

	const onClick = useCallback(
		() => onGenerate( summary ),
		[ onGenerate, summary ]
	);

	useEffect( () => {
		if ( ! askForSummary ) {
			const previousSummary = dataHelper.getAttribute(
				'kubioAI.meta.summary',
				''
			);

			onGenerate( previousSummary );
		}
	}, [ onGenerate, dataHelper, askForSummary ] );

	if ( ! askForSummary ) {
		return <></>;
	}

	return (
		<Modal
			className={ 'kubio-ai-wizard-modal kubio-generate-ai-section auto' }
			title={
				<Flex>
					<FlexBlock className="kubio-ai-wizard-modal__title">
						<Icon
							icon={ KubioAI }
							className="kubio-ai-logo-colored kubio-ai-logo-animated"
						/>
						{ sectionRef.current?.type === 'hand-pick'
							? __( 'Generate new section AI', 'kubio' )
							: __( 'Regenerate content', 'kubio' ) }
					</FlexBlock>
					<FlexItem>
						<Button
							onClick={ () => setVisible( false ) }
							icon={ close }
							label={ __( 'Close', 'kubio' ) }
						/>
					</FlexItem>
				</Flex>
			}
			isDismissible={ false }
			// Esc closes it like the close button ( the modal fades out before this, a no-op brought it back )
			onRequestClose={ () => setVisible( false ) }
			shouldCloseOnClickOutside={ false }
		>
			<Flex
				className={ 'kubio-generate-ai-section__content' }
				align={ 'normal' }
			>
				<Flex
					className={
						'kubio-generate-ai-section__content__section-preview'
					}
					justify={ 'center' }
				>
					<div
						className={ classnames(
							'section-preview-image-wrapper',
							sectionRef.current?.pattern &&
								'ai-hand-picked-section'
						) }
					>
						<img
							src={
								sectionRef.current?.pattern
									? sectionRef.current.pattern.screenshot
									: staticAssetURL(
											'ai-assets/placeholder.png'
									  )
							}
							alt="placeholder"
						/>
					</div>
				</Flex>
				<Flex
					className={
						'kubio-generate-ai-section__content__summary-wrapper'
					}
					direction={ 'column' }
					gap={ 3.75 }
				>
					<TextareaControl
						label={ __(
							"Write a brief description to Kubio AI about the new section's content.",
							'kubio'
						) }
						className={ classnames(
							'kubio-ai-summary-field'
							//errors?.short_desc && 'has-errors'
						) }
						value={ summary }
						onChange={ setSummary }
						rows={ 6 }
					/>
					<Flex justify={ 'flex-end' } gap={ 2.5 }>
						{ sectionRef.current?.type === 'hand-pick' && (
							<Button
								className={ 'kubio-ai-change-section' }
								onClick={ onChangeSection }
							>
								{ __( 'Change section', 'kubio' ) }
							</Button>
						) }
						<Button
							className={ 'kubio-ai-button' }
							onClick={ onClick }
						>
							{ __( 'Generate', 'kubio' ) }
						</Button>
					</Flex>
				</Flex>
			</Flex>
		</Modal>
	);
};

export default GenerateSectionModal;
