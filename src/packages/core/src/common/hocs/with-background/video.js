import { LodashBasic, BackgroundParserUtils } from '@kubio/style-manager';
import { getBackendData } from '@kubio/utils';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
const YOUTUBE_MIME = 'video/x-youtube';

const YOUTUBE_VIDEO_ID_REGEX =
	/^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/)|(?:(?:watch)?\?v(?:i)?=|&v(?:i)?=))([^#&?]*).*/;

const composeYoutubeEmbedUrl = ( url ) => {
	const urlMatch = url.match( YOUTUBE_VIDEO_ID_REGEX );
	if ( ! urlMatch ) {
		return null;
	}

	const videoId = urlMatch[ 1 ];
	return addQueryArgs( getBackendData( 'ajax_url' ), {
		action: 'kubio_url_previewer',
		url: addQueryArgs( `https://www.youtube.com/embed/${ videoId }`, {
			autoplay: 1,
			controls: 0,
			disablekb: 1,
			fs: 0,
			iv_load_policy: 3,
			loop: 1,
			modestbranding: 1,
			playsinline: 1,
			rel: 0,
			showinfo: 0,

			/**
			 * Sometimes the mute function used in the onRead event did not work, but using this options the videos are
			 * always muted
			 */
			mute: 1,

			playlist: videoId,
		} ),
		_wpnonce: getBackendData( 'kubio_ajax_nonce' ),
		empty_message: __( 'Please set a video URL.', 'kubio' ),
	} );
};

const BackgroundVideo = ( props ) => {
	const { value } = props;
	const mergedValue = LodashBasic.merge(
		{},
		BackgroundParserUtils.videoDefault,
		value
	);
	const { poster, type, position } = mergedValue;

	const positionX = parseFloat( position.x ).toFixed( 4 );
	const positionY = parseFloat( position.y ).toFixed( 4 );

	let mimeType = YOUTUBE_MIME;

	if ( type === 'internal' ) {
		mimeType = LodashBasic.get( mergedValue, 'internal.mimeType' );

		// fallback on the 'mime' path
		// eslint-disable-next-line no-unused-expressions
		typeof mimeType === 'undefined'
			? ( mimeType = LodashBasic.get( mergedValue, 'internal.mime' ) )
			: null;
	}

	const id = `background-video`;
	const className = 'cp-video-bg background-layer kubio-video-background';
	const wrapperComputedStyle = {
		backgroundImage: `url(${ poster.url })`,
	};
	const url = LodashBasic.get( mergedValue, [ type, 'url' ] );

	const { previewMimeType, previewVideo } = useMemo( () => {
		if ( mimeType === YOUTUBE_MIME ) {
			const nextURL = composeYoutubeEmbedUrl( url );
			if ( nextURL ) {
				return {
					previewVideo: nextURL,
					previewMimeType: 'kubio-preview-iframe',
				};
			}
		}

		return {
			previewMimeType: mimeType,
			previewVideo: url,
		};
	}, [ mimeType, url ] );

	return (
		<div
			id={ id }
			style={ wrapperComputedStyle }
			data-video={ previewVideo }
			data-poster={ poster?.url }
			data-mime-type={ previewMimeType }
			data-position-x={ positionX }
			data-position-y={ positionY }
			data-kubio-component="video-background"
			className={ className }
		/>
	);
};

export { BackgroundVideo };
