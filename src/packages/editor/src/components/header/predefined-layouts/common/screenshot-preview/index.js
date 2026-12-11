import { forwardRef, memo } from '@wordpress/element';
import classnames from 'classnames';
import { FavoriteComponent } from '../favorite-component';
import { ImgWithLoading } from '../img-with-loading';

const ScreenshotPreview = memo(
	forwardRef(
		(
			{
				screenshot,
				screenshotFull,
				label = '',
				isPack = false,
				labelSlot,
				showFull = false,
				uniqueId,
				isPro = false,
				showFavorite = true,
				isLandscape = false,
				showLabel = true,
				addUniquePreviewAttribute = true,
				showAnimationAtLoad,
				onClick,
				onLoad,
				favoriteType,
				favoriteId,
				relatedFavoriteId,
				children,
				addImageType,
				tag,
				...props
			},
			ref
		) => {
			const url = showFull ? screenshotFull : screenshot;
			uniqueId = uniqueId ? uniqueId : url;

			let isFreeBuild = true;

			const showProBadge = isFreeBuild && isPro;

			let outerProps = {};

			if ( addUniquePreviewAttribute ) {
				outerProps = {
					'data-unique-id': uniqueId,
				};
			}

			return (
				<div
					key={ uniqueId }
					className="kubio-predefined-layouts__screenshot-preview__outer"
					{ ...outerProps }
					{ ...props }
				>
					<div
						ref={ ref }
						className={ classnames(
							'kubio-predefined-layouts__screenshot-preview__parent',
							{
								'kubio-predefined-layouts__screenshot-preview__parent--with-pack':
									isPack,
								'kubio-predefined-layouts__screenshot-preview__parent--is-landscape':
									isLandscape,
							}
						) }
					>
						<div
							className={
								'kubio-predefined-layouts__screenshot-preview kubio-pro-item--small'
							}
							onClick={ onClick }
							onKeyDown={ ( event ) => {
								if (
									onClick &&
									( event.key === 'Enter' ||
										event.key === ' ' )
								) {
									event.preventDefault();
									onClick( event );
								}
							} }
							role={ onClick ? 'button' : undefined }
							tabIndex={ onClick ? 0 : undefined }
						>
							<ImgWithLoading
								src={ url }
								uniqueId={ uniqueId }
								showAnimationAtLoad={ showAnimationAtLoad }
								onLoad={ onLoad }
								addImageType={ addImageType }
							/>
						</div>
						{ showLabel && (
							<div className="kubio-predefined-layouts__screenshot-preview__label">
								<div className="kubio-predefined-layouts__screenshot-preview__label__with-badge">
									{ showProBadge && (
										<span className="kubio-pro-item__badge">
											PRO
										</span>
									) }
									{ label }
								</div>

								{ showFavorite && (
									<FavoriteComponent
										type={ favoriteType }
										id={ favoriteId }
										relatedFavoriteId={ relatedFavoriteId }
									/>
								) }
								{ labelSlot }
							</div>
						) }
						{ children }
					</div>
					{ isPack && (
						<div className="kubio-predefined-layouts__screenshot-preview__pack">
							<div className="kubio-predefined-layouts__screenshot-preview__pack__layer kubio-predefined-layouts__screenshot-preview__pack--layer-1" />
							<div className="kubio-predefined-layouts__screenshot-preview__pack__layer kubio-predefined-layouts__screenshot-preview__pack--layer-2" />
						</div>
					) }
				</div>
			);
		}
	)
);

export { ScreenshotPreview };
