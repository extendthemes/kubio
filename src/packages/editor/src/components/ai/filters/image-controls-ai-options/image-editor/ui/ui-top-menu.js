import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useImageEditorContext } from '../context';
import { EDITOR_SECTIONS, EDITOR_TABS } from '../image-editor-data';
import { AIProBadge } from '../../pro/utils';
import { getBackendData } from '@kubio/utils';

const UITopMenu = () => {
	const { editorTab, setEditorTab, backToSection } = useImageEditorContext();
	const showFreeImagesTab = getBackendData( 'showFreeImagesTab' );
	if ( showFreeImagesTab ) {
		return <></>;
	}
	return (
		<div className="kubio-ai-image-editor-menu">
			<Button
				onClick={ () => {
					setEditorTab( EDITOR_TABS.imageSearch.slug );
					backToSection( EDITOR_SECTIONS.imageSearch );
				} }
				className={
					editorTab === EDITOR_TABS.imageSearch.slug
						? 'kubio-ai-button-tab'
						: ''
				}
			>
				{ __( 'Search', 'kubio' ) }
			</Button>

			<Button
				onClick={ () => {
					setEditorTab( EDITOR_TABS.imageGenerate.slug );
					backToSection( EDITOR_SECTIONS.generate );
				} }
				className={
					editorTab === EDITOR_TABS.imageGenerate.slug
						? 'kubio-ai-button-tab'
						: ''
				}
			>
				{ __( 'Generate', 'kubio' ) }
				<AIProBadge />
			</Button>
		</div>
	);
};

export { UITopMenu };
