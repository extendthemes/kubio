import { useGenerativeImageContext } from './generative-image-context';
import { SingleImageGallery } from './single-image-gallery';

const GenerativeImageGallery = () => {
	const { imageGallery } = useGenerativeImageContext();
	return (
		<div className="kubio-ai-generated-images">
			{ imageGallery.map( ( image, index ) => (
				<SingleImageGallery image={ image } key={ index } />
			) ) }
		</div>
	);
};

export { GenerativeImageGallery };
