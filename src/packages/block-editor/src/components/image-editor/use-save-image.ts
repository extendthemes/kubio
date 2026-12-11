// kubio start: the media edit endpoint, for editors without the media edit setting
// Disable Reason: the Kubio editor settings have no mediaEditKey function.
// eslint-disable-next-line no-restricted-imports
import apiFetch from '@wordpress/api-fetch';
// kubio end
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';
import { __unstableStripHTML as stripHTML } from '@wordpress/dom';
import { store as blockEditorStore } from '../../store';
import { mediaEditKey } from '../../store/private-keys';
import type { EditMediaEntity, SaveImage, SaveImageOptions } from './types';

// kubio start: the Kubio editor sets no mediaEditKey in the block editor settings ( only the core editor does ), call the endpoint as the fork did before 7.0
// The id comes from the saved block: only a numeric media id may go in the REST path ( WP 7.1.5 security fix, like core-data's isSafeEntityKey ).
const kubioEditMediaEntity: EditMediaEntity = ( mediaId, edits ) =>
	/^\d+$/.test( String( mediaId ) )
		? ( apiFetch( {
				path: `/wp/v2/media/${ mediaId }/edit`,
				method: 'POST',
				data: edits,
		  } ) as Promise< { id: number; source_url: string } > )
		: Promise.reject( new Error( 'Invalid media id.' ) );
// kubio end

const messages = {
	crop: __( 'Image cropped.' ),
	rotate: __( 'Image rotated.' ),
	cropAndRotate: __( 'Image cropped and rotated.' ),
};

export default function useSaveImage( {
	crop,
	rotation,
	url,
	id,
	onSaveImage,
	onFinishEditing,
}: SaveImageOptions ): SaveImage {
	const { createErrorNotice, createSuccessNotice } =
		useDispatch( noticesStore );
	const [ isInProgress, setIsInProgress ] = useState( false );
	const { editMediaEntity } = useSelect( ( select ) => {
		const settings = select( blockEditorStore ).getSettings();
		return {
			// The editor sets the media edit function under a private key.
			editMediaEntity:
				(
					settings as unknown as Record<
						symbol,
						EditMediaEntity | undefined
					>
				 )?.[ mediaEditKey ] ??
				// kubio: the endpoint call when the editor sets no media edit function
				kubioEditMediaEntity,
		};
	}, [] );

	const cancel = useCallback( () => {
		setIsInProgress( false );
		onFinishEditing();
	}, [ onFinishEditing ] );

	const apply = useCallback( async () => {
		if ( ! editMediaEntity ) {
			onFinishEditing();
			createErrorNotice(
				__( 'Sorry, you are not allowed to edit images on this site.' ),
				{
					id: 'image-editing-error',
					type: 'snackbar',
				}
			);
			return;
		}

		setIsInProgress( true );

		const modifiers: {
			type: string;
			args: Record< string, number >;
		}[] = [];

		if ( rotation > 0 ) {
			modifiers.push( {
				type: 'rotate',
				args: {
					angle: rotation,
				},
			} );
		}

		// The crop script may return some very small, sub-pixel values when the image was not cropped.
		// Crop only when the new size has changed by more than 0.1%.
		// The cropper reports the cropped area once the image loads.
		if ( crop!.width < 99.9 || crop!.height < 99.9 ) {
			modifiers.push( {
				type: 'crop',
				args: {
					left: crop!.x,
					top: crop!.y,
					width: crop!.width,
					height: crop!.height,
				},
			} );
		}

		if ( modifiers.length === 0 ) {
			// No changes to apply.
			setIsInProgress( false );
			onFinishEditing();
			return;
		}

		const modifierType =
			modifiers.length === 1 ? modifiers[ 0 ].type : 'cropAndRotate';

		try {
			const savedImage = await editMediaEntity(
				id,
				{
					src: url,
					modifiers,
				},
				{ throwOnError: true }
			);

			if ( savedImage ) {
				onSaveImage( {
					id: savedImage.id,
					url: savedImage.source_url,
				} );

				createSuccessNotice(
					messages[ modifierType as keyof typeof messages ],
					{
						type: 'snackbar',
						actions: [
							{
								label: __( 'Undo' ),
								onClick: () => {
									onSaveImage( {
										id,
										url,
									} );
								},
							},
						],
					}
				);
			}
		} catch ( error ) {
			createErrorNotice(
				sprintf(
					/* translators: %s: Error message. */
					__( 'Could not edit image. %s' ),
					// Media edit rejections carry a message.
					stripHTML( ( error as Error ).message )
				),
				{
					id: 'image-editing-error',
					type: 'snackbar',
				}
			);
		} finally {
			setIsInProgress( false );
			onFinishEditing();
		}
	}, [
		crop,
		rotation,
		id,
		url,
		onSaveImage,
		createErrorNotice,
		createSuccessNotice,
		onFinishEditing,
		editMediaEntity,
	] );

	return useMemo(
		() => ( {
			isInProgress,
			apply,
			cancel,
		} ),
		[ isInProgress, apply, cancel ]
	);
}
