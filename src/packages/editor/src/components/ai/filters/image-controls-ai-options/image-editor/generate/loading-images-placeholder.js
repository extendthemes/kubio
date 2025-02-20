import { generatePlaceholderImage } from '../../image-utils';
import { useImageEditorContext } from '../context';
import { DummyImage } from '../dummy-image.js';

export const LoadingImagesPlaceholder = ( { totalImages } ) => {
	const { numberOfImages, imageSize } = useImageEditorContext();

	const placeholders = [];

	const placeholderImage = generatePlaceholderImage(
		imageSize[ 0 ],
		imageSize[ 1 ],
		1
	);

	for ( let i = 0; i < numberOfImages; i++ ) {
		placeholders.push(
			<DummyImage
				key={ i }
				grid={ totalImages }
				placeholderImage={ placeholderImage }
			/>
		);
	}
	return <>{ placeholders }</>;
};
