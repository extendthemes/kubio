import { staticAssetURL } from '@kubio/utils';
import { Button, Icon } from '@wordpress/components';
import { upgradeToPro, getStringValueWithId } from '@kubio/pro';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { check } from '@wordpress/icons';
import { DummyImage } from '../image-editor/dummy-image.js';

export const PopupAI = ( { urlArgs } ) => {
	const onClickUpgrade = useCallback(
		( event ) => {
			event.preventDefault();
			upgradeToPro( urlArgs );
		},
		[ urlArgs ]
	);

	return (
		<div className="kubio-ai-pro-popup-background ">
			<div className="kubio-ai-generated-images">
				<DummyImage />
				<DummyImage />
				<DummyImage />
				<DummyImage />
			</div>
			<div className="kubio-ai-pro-popup">
				<div className="kubio-ai-pro-content">
					<h1>
						{ __(
							'Generate awesome images with Kubio AI',
							'kubio'
						) }
					</h1>
				</div>
				<img
					src={ staticAssetURL( 'ai-assets/pro-img.png' ) }
					alt={ 'final-message' }
				/>

				<div className="kubio-ai-pro-content upgrade-to-pro__content">
					<p className="kubio-ai-pro-content-lead">
						{ __(
							'Hello there! 🌈 Did you know you can unlock a whole new world of creativity with Kubio PRO?',
							'kubio'
						) }
					</p>

					<ul className="kubio-ai-pro-content-features">
						<li>
							<Icon icon={ check } size={ 16 } />
							{ __(
								'Generate new images by just writing a few words.',
								'kubio'
							) }
						</li>

						<li>
							<Icon icon={ check } size={ 16 } />
							{ __(
								'Create different kinds of images like paintings, 3D models, photographic, etc.',
								'kubio'
							) }
						</li>

						<li>
							<Icon icon={ check } size={ 16 } />
							{ __(
								'Easily adjust images using the generative fill feature.',
								'kubio'
							) }
						</li>
					</ul>

					<Button
						className={ 'btn-upgrade' }
						onClick={ onClickUpgrade }
					>
						{ getStringValueWithId( 'pro.upgrade.label' ) }
					</Button>
				</div>
			</div>
		</div>
	);
};
