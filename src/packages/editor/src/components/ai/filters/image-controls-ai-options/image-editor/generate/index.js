import { useImageEditorContext } from '../context';

import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { ImageEditorContentTemplate } from '../ui/ui-content-template';

import { GeneratedImages } from './generated-images';
import { SidebarGenerate } from './sidebar-generate';
import { UITopMenu } from '../ui/ui-top-menu';
import { AIProItemOnFreeWrapperClass } from '../../pro/utils';
import { ImageGenerateEmpty } from './image-generate-empty';
import { isFreeVersion } from '@kubio/pro';
import { PopupAI } from '../../pro/popup-ai';
import { LoadingImagesPlaceholder } from './loading-images-placeholder';

const ImageDisplayGrid = ( { generatedImages, isGenerating, totalImages } ) => {
	return (
		<div
			className={ `kubio-ai-generated-images kubio-ai-generated-images-${ totalImages }` }
		>
			{ generatedImages.length > 0 && (
				<GeneratedImages
					generatedImages={ generatedImages }
					totalImages={ totalImages }
				/>
			) }

			{ isGenerating && (
				<LoadingImagesPlaceholder totalImages={ totalImages } />
			) }
		</div>
	);
};

const ImageGeneratorContent = ( {
	generatedImages,
	isGenerating,
	totalImages,
} ) => {
	return (
		<>
			{ ( generatedImages.length > 0 || isGenerating === true ) && (
				<ImageDisplayGrid
					generatedImages={ generatedImages }
					isGenerating={ isGenerating }
					totalImages={ totalImages }
				/>
			) }

			{ generatedImages.length === 0 && isGenerating === false && (
				<ImageGenerateEmpty />
			) }
		</>
	);
};

const upgradeURLArgs = {
	source: 'ai-image-generator',
	content: 'ai-image-generator',
};

const ImageGenerator = () => {
	const { generatedImages, isGenerating, numberOfImages } =
		useImageEditorContext();
	const totalImages = isGenerating
		? numberOfImages + generatedImages.length
		: generatedImages.length;

	return (
		<>
			<ImageEditorSidebarTemplate
				classNames={ `${ AIProItemOnFreeWrapperClass }` }
			>
				<UITopMenu />
				<SidebarGenerate />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate
				classes={
					generatedImages.length > 0 || isGenerating
						? ''
						: 'kubio-ai-image-results-empty-wrapper'
				}
			>
				{ isFreeVersion() ? (
					<PopupAI urlArgs={ upgradeURLArgs } />
				) : (
					<ImageGeneratorContent
						generatedImages={ generatedImages }
						isGenerating={ isGenerating }
						totalImages={ totalImages }
					/>
				) }
			</ImageEditorContentTemplate>
		</>
	);
};

export { ImageGenerator };
