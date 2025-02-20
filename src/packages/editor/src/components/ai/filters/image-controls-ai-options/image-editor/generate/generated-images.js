import { SingleImage } from './single-image';

const GeneratedImages = ( { generatedImages, totalImages } ) => {
	return (
		<>
			{ generatedImages &&
				generatedImages.map( ( image, index ) => (
					<SingleImage
						image={ image }
						key={ index }
						grid={ totalImages }
					/>
				) ) }
		</>
	);
};

export { GeneratedImages };
