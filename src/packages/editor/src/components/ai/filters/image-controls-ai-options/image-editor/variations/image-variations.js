import { useImageEditorContext } from '../context';
import { SingleImage } from '../generate/single-image';
import { ImageVariationOriginal } from './image-variation-original';

const ImageVariationsImages = () => {
	const { getImageVariations } = useImageEditorContext();

	const images = getImageVariations();
	return (
		<div
			className={ `kubio-ai-generated-images kubio-ai-generated-images-${
				images.length + 1
			}` }
		>
			<ImageVariationOriginal grid={ images.length + 1 } />

			{ images.length > 0 &&
				images.map( ( image, index ) => (
					<SingleImage
						image={ image }
						key={ index }
						grid={ images.length + 1 }
					/>
				) ) }
		</div>
	);
};

export { ImageVariationsImages };
