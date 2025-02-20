import { __ } from '@wordpress/i18n';
import { FormFileUpload } from '@wordpress/components';
import { usePresetModalContext } from './use-preset-modal-context';
import { memo } from '@wordpress/element';

const ScreenshotControl = memo( () => {
	const { state, setState } = usePresetModalContext();

	const onScreenshotChange = ( e ) => {
		const files = e.target.files;
		if ( files.length < 1 ) {
			return;
		}

		const file = files[ 0 ];

		// Check if the file is an image.
		if ( file.type && ! file.type.startsWith( 'image/' ) ) {
			console.log( 'File is not an image.', file.type, file );
			return;
		}

		const reader = new window.FileReader();
		let screenshot = null;
		reader.addEventListener( 'load', ( event ) => {
			screenshot = event.target.result;
			setState( {
				...state,
				screenshot,
				screenshot_preview: null,
			} );
		} );
		reader.readAsDataURL( file );
	};

	return (
		<>
			<div className="kubio-save-snippet-popup__option">
				<span>{ __( 'Block screenshot', 'kubio' ) }</span>
				<FormFileUpload
					type="file"
					onChange={ onScreenshotChange }
					accept="image/*"
				>
					<span className="components-button is-link">
						{ state.screenshot && __( 'Replace', 'kubio' ) }
						{ ! state.screenshot && __( 'Upload', 'kubio' ) }
					</span>
				</FormFileUpload>
			</div>
			<div className="kubio-save-snippet-popup__media-placeholder">
				{ state.screenshot && (
					<img
						src={ state.screenshot }
						alt=""
						className="kubio-save-snippet-popup__screenshot_preview"
					/>
				) }
				{ state.screenshot_preview && (
					<img
						src={ state.screenshot_preview }
						alt=""
						className="kubio-save-snippet-popup__screenshot_preview"
					/>
				) }
			</div>
		</>
	);
} );

export { ScreenshotControl };
