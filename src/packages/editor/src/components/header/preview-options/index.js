import _ from 'lodash';
import { Button } from '@wordpress/components';
import { STORE_KEY } from '@kubio/constants';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { desktop, mobile, tablet } from '@wordpress/icons';
import { addQueryArgs } from '@wordpress/url';
import { openPreviewWindow } from './preview-window';
import { useChangesetPost } from './use-changest-post';
import { usePrepareChangeset } from './use-prepare-changeset';
import shortid from 'shortid';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { getPreviewElementByModelId } from '@kubio/utils';
import { useBlocksOwnerDocument } from '@kubio/editor-data';
import { useEffect } from '@wordpress/element';
import scrollIntoView from 'scroll-into-view';

const devices = [
	{
		title: __( 'Desktop', 'kubio' ),
		name: 'Desktop',
		icon: desktop,
	},
	{
		title: __( 'Tablet', 'kubio' ),
		name: 'Tablet',
		icon: tablet,
	},

	{
		title: __( 'Mobile', 'kubio' ),
		name: 'Mobile',
		icon: mobile,
	},
];

const PreviewOptions = ( { deviceType, setDeviceType } ) => {
	const { isDirty } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords } = select( 'core' );
		const dirtyEntityRecords = __experimentalGetDirtyEntityRecords();

		return {
			isDirty: dirtyEntityRecords.length > 0,
		};
	} );

	const prepareChangeset = usePrepareChangeset();
	const { saveChangeset } = useChangesetPost();
	const { currentPageURL } = useSelect( ( select ) => {
		const page = select( STORE_KEY ).getPage();
		const link = _.get( page, 'link' );
		const path = _.get( page, 'path' );
		const url = link ? link : path;

		return {
			currentPageURL: ( url ?? '' ).replace( /\/$/, '' ),
		};
	} );

	const getSelectedBlockClientId = useSelect( ( select ) => {
		return () => {
			const { getSelectedBlockClientIds } = select( blockEditorStore );
			const clientIds = getSelectedBlockClientIds();
			return clientIds.length ? clientIds[ 0 ] : '';
		};
	} );

	const preparePreview = async ( {} ) => {
		const window = openPreviewWindow();
		let uuid = 'saved';
		const random = `${ shortid.generate() }-${ shortid.generate() }`;

		if ( isDirty ) {
			const data = await prepareChangeset();
			uuid = await saveChangeset( data );
		}

		window.location = addQueryArgs( currentPageURL, {
			'kubio-preview': uuid,
			'kubio-random': random,
		} );
	};

	const { hideInsertionPoint } = useDispatch( 'core/block-editor' );

	const handleSetDevice = ( name ) => () => {
		setDeviceType( name );
		hideInsertionPoint();
	};

	const blockOwnerDocument = useBlocksOwnerDocument();

	useEffect( () => {
		const selectedBlock = getPreviewElementByModelId(
			getSelectedBlockClientId(),
			blockOwnerDocument
		);

		if ( ! ( ! selectedBlock || ! deviceType ) ) {
			scrollIntoView( selectedBlock );
		}
	}, [ deviceType ] );

	return (
		<div className={ 'kubio-preview-options' }>
			{ devices.map( ( { name, title, icon } ) => (
				<Button
					key={ name }
					icon={ icon }
					isPressed={ name === deviceType }
					label={ title }
					onClick={ handleSetDevice( name ) }
				/>
			) ) }

			{ currentPageURL !== '' && (
				<Button onClick={ preparePreview }>
					{ __( 'Preview', 'kubio' ) }
				</Button>
			) }
		</div>
	);
};

export { PreviewOptions };
