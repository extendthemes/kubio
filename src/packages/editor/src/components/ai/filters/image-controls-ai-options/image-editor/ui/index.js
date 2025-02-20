import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Icon,
	Modal,
} from '@wordpress/components';

import { __ } from '@wordpress/i18n';
import { ImageGenerator } from '../generate';
import { ImageEdit } from '../edit';
import { close } from '@wordpress/icons';
import { KubioAI } from '@kubio/icons';
import { useImageEditorContext } from '../context';
import { ImageView } from '../view';
import { ImageVariations } from '../variations';
import { GenerativeFill } from '../generative-fill';
import { ImageSearch } from '../image-search';
import {
	EDITOR_SECTIONS,
	EDITOR_TABS,
	getTabLabel,
} from '../image-editor-data';
import classnames from 'classnames';
import { AIProItemOnFreeClass } from '../../pro/utils';
import {
	ImageSearchContext,
	useImageSearchContextData,
} from '../image-search/image-search-context';

const ImageEditorUI = () => {
	const context = useImageEditorContext();
	const { editorSection, editorTab, closeModal } = context;

	const contextSearch = useImageSearchContextData();

	return (
		<ImageSearchContext.Provider value={ contextSearch }>
			<Modal
				className={ 'kubio-ai-image-editor kubio-ai-wizard-modal' }
				overlayClassName={ 'kubio-ai-close-modal' }
				title={
					<Flex>
						<FlexBlock className="kubio-ai-wizard-modal__title">
							<Icon
								icon={ KubioAI }
								className="kubio-ai-logo-colored kubio-ai-logo-animated"
							/>
							{ getTabLabel( editorTab ) }
						</FlexBlock>
						<FlexItem>
							<Button
								onClick={ closeModal }
								icon={ close }
								label={ __( 'Close', 'kubio' ) }
							/>
						</FlexItem>
					</Flex>
				}
				isDismissible={ false }
			>
				<div
					className={ classnames(
						'kubio-ai-image-editor-wrapper',
						AIProItemOnFreeClass
					) }
				>
					{ editorTab === EDITOR_TABS.imageGenerate.slug && (
						<>
							{ editorSection === EDITOR_SECTIONS.generate && (
								<ImageGenerator />
							) }
							{ editorSection === EDITOR_SECTIONS.edit && (
								<ImageEdit />
							) }
							{ editorSection === EDITOR_SECTIONS.view && (
								<ImageView />
							) }
							{ editorSection ===
								EDITOR_SECTIONS.generativeFill && (
								<GenerativeFill />
							) }
							{ editorSection === EDITOR_SECTIONS.variations && (
								<ImageVariations />
							) }
						</>
					) }

					{ editorTab === EDITOR_TABS.imageSearch.slug && (
						<>
							{ editorSection === EDITOR_SECTIONS.imageSearch && (
								<ImageSearch />
							) }
						</>
					) }
				</div>
			</Modal>
		</ImageSearchContext.Provider>
	);
};

export { ImageEditorUI };
