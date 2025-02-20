import { MenuItem, ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { KubioAI } from '@kubio/icons';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { ImageEditor } from './image-editor';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { createHigherOrderComponent } from '@wordpress/compose';
import { STORE_KEY } from '@kubio/constants';
import { AI_IN_PRO } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { getNamesOfBlocks } from '@kubio/block-library';
import { BlockControls } from '@wordpress/block-editor';
import { useKubioBlockContext } from '@kubio/core';
import { getImageAspectRatio } from './image-utils';
import { get } from 'lodash';
import { ProItem } from '@kubio/pro';
import { createBlock } from '@wordpress/blocks';

const { MULTIPLE_IMAGES, IMAGE } = getNamesOfBlocks();
const supportedBlocks = [ MULTIPLE_IMAGES, IMAGE ];

const ImageToolbar = ( { value, onChange, onlyImages = true, onClose } ) => {
	const anchor = useRef();
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
	const [ aiSetupModal, aiCheckSetup ] = useIsAISetupComplete();
	const { dataHelper } = useKubioBlockContext();
	const parentId = dataHelper.options.clientId;

	const onAIButtonClicked = useCallback( () => {
		aiCheckSetup( () => {
			setIsPopoverVisible( ( val ) => ! val );
		} );
	}, [ aiCheckSetup ] );

	const { insertBlock } = useDispatch( 'core/block-editor' );

	const onURLChange = useCallback(
		( val, prompt, id = 0 ) => {
			const newImage = {
				url: val,
				id,
				caption: prompt,
				alt: '',
			};

			if ( value ) {
				onClose();

				onChange( newImage );
				return;
			}
			// if there is no image selected, we are in the gallery
			const galleryImages = dataHelper.withChildren();
			const lastBlock = galleryImages[ galleryImages.length - 1 ];
			// add the new image to the gallery
			const blockToInsert = createBlock( lastBlock.block.name );

			blockToInsert.attributes = {
				url: val,
				id,
				caption: prompt,
			};

			insertBlock( blockToInsert, galleryImages.length, parentId, true );

			setModalVisibility();
		},
		[ value, dataHelper, insertBlock, parentId, onClose, onChange ]
	);

	const setModalVisibility = () => {
		setIsPopoverVisible( ( val ) => ! val );
	};

	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY ).isAICapabilityEnabled();
	}, [] );

	if ( ! onlyImages ) {
		return <></>;
	}

	const replaceLabel = value
		? __( 'Replace with AI', 'kubio' )
		: __( 'Add with AI', 'kubio' );

	return (
		<>
			{ aiSetupModal }
			{ isAIEnabled && (
				<ProItem
					isProItem={ AI_IN_PRO }
					tag={ MenuItem }
					ref={ anchor }
					onClick={ onAIButtonClicked }
					icon={ KubioAI }
					urlArgs={ {
						source: 'AI',
						content: 'ai-image',
					} }
				>
					{ replaceLabel }
				</ProItem>
			) }
			{ isPopoverVisible && (
				<ImageEditor
					className="kubio-options-popover"
					anchor={ anchor.current }
					onClose={ setModalVisibility }
					onSelectImage={ onURLChange }
					initialImage={ value }
				/>
			) }
		</>
	);
};

const withImageToolbar = createHigherOrderComponent(
	( Component ) => ( props ) => {
		return (
			<>
				<ImageToolbar { ...props } />
				<Component { ...props } />
			</>
		);
	},
	'withImageToolbar'
);

addFilter(
	'kubio.blockEditor.mediaReplaceFlow.afterUploadComponent',
	'kubio.control.ImageToolbar',
	withImageToolbar,
	4
);

const AIToolbarButton = ( { value, BlockEdit, ...props } ) => {
	const [ aiSetupModal, aiCheckSetup ] = useIsAISetupComplete();
	const anchor = useRef();
	const initialImage = useRef( '' );
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
	const { dataHelper } = useKubioBlockContext();
	const sessionActiveImageId = dataHelper.getContextProp( 'activeImageId' );
	const childrenHelpers = dataHelper.withChildren();
	const initialPrompt =
		get( dataHelper, [ 'localData', 'kubioAI', 'imageTerms' ] ) || '';

	const onAIButtonClicked = useCallback( () => {
		aiCheckSetup( () => {
			setIsPopoverVisible( ( val ) => ! val );
		} );
	}, [ aiCheckSetup ] );

	useEffect( () => {
		if ( dataHelper.blockName === IMAGE ) {
			initialImage.current = dataHelper.getAttribute( 'url' );
		}
	}, [ dataHelper ] );

	const onURLChange = async ( url ) => {
		if ( dataHelper.blockName === IMAGE ) {
			dataHelper.setAttribute( 'url', url );
			dataHelper.setAttribute( 'id', 0 );
			return;
		}

		const itemDataHelper = childrenHelpers.find(
			// eslint-disable-next-line no-shadow
			( dataHelper ) => dataHelper.clientId === sessionActiveImageId
		);
		const aspectRatio = await getImageAspectRatio( url );

		if ( itemDataHelper ) {
			itemDataHelper.setAttribute( 'url', url );
			itemDataHelper.setAttribute( 'id', 0 );

			itemDataHelper.setAttribute( 'aspectRatio', aspectRatio );
		}
	};

	return (
		<>
			{ aiSetupModal }
			<BlockControls>
				<ToolbarGroup className="kubio-toolbar-text-ai">
					<ProItem
						isProItem={ AI_IN_PRO }
						tag={ ToolbarButton }
						name="kubio-ai"
						icon={ KubioAI }
						title={ __( 'Kubio AI', 'kubio' ) }
						className="kubio-toolbar-text-ai"
						onClick={ onAIButtonClicked }
					/>
				</ToolbarGroup>
			</BlockControls>
			{ isPopoverVisible && (
				<ImageEditor
					className="kubio-options-popover"
					anchor={ anchor.current }
					onClose={ () => setIsPopoverVisible( false ) }
					onSelectImage={ onURLChange }
					initialImage={ initialImage.current }
					initialPrompt={ initialPrompt }
				/>
			) }
			<BlockEdit { ...props } />
		</>
	);
};
const withToolbarControls = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const { name } = props;

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		if ( ! isAIEnabled || ! supportedBlocks.includes( name ) ) {
			return <BlockEdit { ...props } />;
		}

		return <AIToolbarButton BlockEdit={ BlockEdit } { ...props } />;
	},
	'withKubioAIToolbarControls'
);

addFilter(
	'editor.BlockEdit',
	'kubio/ai/with-toolbar-controls',
	withToolbarControls,
	4
);

export { ImageToolbar };
