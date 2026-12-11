import { KubioBlockAppender } from '@kubio/block-library';

import { EMPTY_ARRAY } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { getShowInternalFeatures } from '@kubio/utils';
import {
	BlockList,
	EditorStyles,
	MediaUpload,
	MediaUploadCheck,
	WritingFlow,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import classNames from 'classnames';
import { AIBlockShortDescription } from '../ai/filters/ai-block-description';
import { SiteLeadsPreviewer } from '../site-leads-previewer';

const IframeContent = ( props ) => {
	const { children, className } = props;
	const editorContentRef = useRef();
	const containerBgMediaUploadRef = useRef();

	const [ modalProps, setModalProps ] = useGlobalSessionProp(
		'containerBgMediaUploadRef',
		{
			dataHelper: null,
			ref: null,
			blockId: null,
			value: null,
		}
	);

	useEffect( () => {
		if ( containerBgMediaUploadRef.current !== null ) {
			setModalProps( { ...modalProps, ref: containerBgMediaUploadRef } );
		}
	}, [ modalProps, setModalProps ] );

	const styles = useSelect( ( select ) => {
		const settings = select( 'core/block-editor' ).getSettings();
		if ( ! settings ) {
			return EMPTY_ARRAY;
		}

		return settings.styles || EMPTY_ARRAY;
	}, [] );

	return (
		<>
			<EditorStyles styles={ styles } />
			<div ref={ editorContentRef } />
			<WritingFlow>
				<BlockList
					className={ classNames(
						className,
						'edit-site-block-editor__block-list',
						'kubio-block-editor__block-list'
					) }
					renderAppender={ KubioBlockAppender }
				/>
				{ getShowInternalFeatures( 'ai' ) && (
					<AIBlockShortDescription />
				) }
				{ children }
			</WritingFlow>
			<SiteLeadsPreviewer />
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'image', 'video' ] }
					value={ modalProps.value }
					onSelect={ ( image ) => {
						const { dataHelper } = modalProps;

						if ( ! dataHelper ) {
							return;
						}

						const background = dataHelper.getStyle( 'background' );

						if (
							background.type === 'image' &&
							image.type === 'image'
						) {
							background.image[ 0 ].source.url = image.url;
						} else if (
							background.type === 'video' &&
							image.type === 'video'
						) {
							background.video.internal.url = image.url;
						}
						dataHelper.setStyle( 'background', background );
					} }
					render={ ( { open } ) => (
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- an empty div, clicked from code to open the media modal
						<div
							ref={ containerBgMediaUploadRef }
							onClick={ open }
						></div>
					) }
				/>
			</MediaUploadCheck>
		</>
	);
};

export { IframeContent };
