import { openMediaPickerPopup } from '@kubio/core-hooks';
import { select } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';

const preventDefault = ( e ) => {
	if ( ! e ) {
		return;
	}
	e.preventDefault();
	e.stopPropagation();
};

// General Items
const EDIT = {
	label: 'edit', // use untranslated text as an identifier
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { selectBlock = _.noop, onSelectPanel = _.noop } = hooks;
		await selectBlock( dataHelper?.clientId );
		onSelectPanel( 'content', '.kubio-section-layout-panel' );
	},
};
const DUPLICATE = {
	label: __( 'Duplicate', 'kubio' ),
	action: async ( { dataHelper, event } ) => {
		preventDefault( event );
		dataHelper.duplicate();
	},
	enabled: ( dataHelper ) => {
		const { hasBlockSupport, canInsertBlockType } =
			select( 'core/block-editor' );
		const { block } = dataHelper.block;
		const rootClientId = dataHelper.withParent().clientId;
		return (
			!! block &&
			hasBlockSupport( block.name, 'multiple', true ) &&
			canInsertBlockType( block.name, rootClientId )
		);
	},
};
const DELETE = {
	label: __( 'Delete', 'kubio' ),
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { removeBlock = _.noop, selectBlock = _.noop } = hooks;
		await selectBlock();
		removeBlock( dataHelper?.clientId, false );
	},
	enabled: ( dataHelper ) => {
		const { canRemoveBlocks } = select( 'core/block-editor' );
		const { block } = dataHelper;
		const rootClientId = dataHelper.withParent().clientId;
		return (
			!! block && canRemoveBlocks( [ dataHelper.clientId ], rootClientId )
		);
	},
};

const CHANGE_IMAGE_VIDEO = {
	label: ( dataHelper ) => {
		const background = dataHelper.getStyle( 'background' );
		if ( background.type === 'image' ) {
			return __( 'Change image', 'kubio' );
		}
		return __( 'Change video', 'kubio' );
	},
	enabled: ( dataHelper ) =>
		[ 'image', 'video' ].includes(
			dataHelper.getStyle( 'background' )?.type
		),
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { selectBlock = _.noop, onSelectPanel = _.noop } = hooks;
		const background = dataHelper.getStyle( 'background', {} );
		await selectBlock( dataHelper?.clientId );
		onSelectPanel( 'content' );
		try {
			const mediaPickerValue = await openMediaPickerPopup( null, {
				title:
					background.type === 'image'
						? __( 'Select image', 'kubio' )
						: __( 'Select video', 'kubio' ),
				allowedTypes:
					background.type === 'image' ? [ 'image' ] : [ 'video' ],
			} );

			dataHelper.group( () => {
				let nextBackground = { ...background };
				if ( background.type === 'image' ) {
					nextBackground = _.set(
						{ ...background },
						'image.0.useFeaturedImage',
						false
					);
					nextBackground = _.set(
						background,
						'image.0.source.url',
						mediaPickerValue.url
					);
				} else {
					nextBackground = _.set(
						{ ...background },
						'video.type',
						'internal'
					);
					nextBackground = _.set(
						background,
						'video.internal.url',
						mediaPickerValue.url
					);
				}

				dataHelper.setStyle( 'background', nextBackground );
			} );
			onSelectPanel( 'style', '.kubio-section-background-panel' );
		} catch ( e ) {
			onSelectPanel( 'style', '.kubio-section-background-panel' );
		}
	},
};

const CHANGE_BACKGROUND = {
	label: __( 'Change background', 'kubio' ),
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { selectBlock = _.noop, onSelectPanel = _.noop } = hooks;
		await selectBlock( dataHelper?.clientId );

		setTimeout( () => {
			onSelectPanel( 'style', '.kubio-section-background-panel' );
		}, 1 );
	},
};

const generalMenuItems = [ [ EDIT ], [ DUPLICATE, DELETE ] ];

const generalItems = {
	EDIT,
	DUPLICATE,
	DELETE,
	CHANGE_BACKGROUND,
	CHANGE_IMAGE_VIDEO,
};

export { preventDefault, generalMenuItems, generalItems };
