import { __ } from '@wordpress/i18n';
import { useImageEditorContext } from '../context';
import classNames from 'classnames';

const ImageVariationOriginal = ( { grid = 1 } ) => {
	const { currentSelectedImage } = useImageEditorContext();
	return (
		<div
			className={ classNames(
				'kubio-ai-image-generator-single-image',
				'kubio-ai-original',
				`kubio-ai-single-image-grid-${ grid }`
			) }
			data-label={ __( 'Original', 'kubio' ) }
		>
			<img src={ currentSelectedImage.filename } alt="" />
		</div>
	);
};

export { ImageVariationOriginal };
