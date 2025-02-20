import classNames from 'classnames';

export const DummyImage = ( { grid = 4, placeholderImage = false } ) => {
	return (
		<div
			className={ classNames(
				'kubio-ai-image-generator-single-image',
				`kubio-ai-single-image-grid-${ grid }`
			) }
		>
			{ placeholderImage && (
				<img
					src={ placeholderImage }
					alt=""
					className="kubio-ai-placeholder-image"
				/>
			) }
		</div>
	);
};
