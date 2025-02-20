import { ImageEditorContentTemplate } from '../ui/ui-content-template';
import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { UITopMenu } from '../ui/ui-top-menu';
import { useImageSearchContext } from './image-search-context';
import { ImageSearchEmpty } from './image-search-empty';
import { SearchResultImages } from './search-result-images';
import { SidebarSearch } from './sidebar-search';

const ImageSearch = () => {
	// const context = useImageSearchContextData();
	const { foundImagePages } = useImageSearchContext();

	return (
		<>
			<ImageEditorSidebarTemplate>
				<UITopMenu />
				<SidebarSearch />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate
				classes={
					( foundImagePages > 0
						? ''
						: 'kubio-ai-image-results-empty-wrapper',
					'kubio-ai-image-editor-content-search' )
				}
			>
				{ foundImagePages > 0 ? (
					<SearchResultImages />
				) : (
					<ImageSearchEmpty />
				) }
			</ImageEditorContentTemplate>
		</>
	);
};

export { ImageSearch };
