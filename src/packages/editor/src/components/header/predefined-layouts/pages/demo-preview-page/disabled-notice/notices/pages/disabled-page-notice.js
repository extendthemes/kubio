import { NoticeText } from '../../notice-text';
import { __ } from '@wordpress/i18n';
import { memo, useCallback, useEffect, useRef } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { getPathAndQueryString } from '@wordpress/url';
import { STORE_KEY } from '@kubio/constants';
import { useModalPages } from '../../../../../pages';
import _ from 'lodash';
import { useKubioNotices } from '@kubio/core';
import { useSetGlobalSessionProp } from '@kubio/editor-data';

const DisabledPageAction = memo( ( { onAction } ) => {
	const { saveEntityRecord, editEntityRecord, saveEditedEntityRecord } =
		useDispatch( 'core' );
	const { setPage } = useDispatch( STORE_KEY );
	const actionCalled = useRef( false );
	const { createErrorNotice } = useKubioNotices();
	const setReady = useSetGlobalSessionProp( 'ready' );
	const { onClose } = useModalPages();
	const onNewPage = useCallback( async () => {
		if ( actionCalled.current ) {
			return;
		}

		//in case the user presses the action button multiple times
		actionCalled.current = true;

		setReady( false );

		onAction();
		onClose();

		const newRecordData = {
			title: 'Kubio page',
			status: 'publish',
		};
		try {
			const newRecord = await saveEntityRecord(
				'postType',
				'page',
				newRecordData
			);
			if ( ! newRecord ) {
				return;
			}

			//we resave the post using the slug as it's unique.
			const newTitle = _.capitalize(
				newRecord?.slug?.replaceAll( '-', ' ' )
			);
			await editEntityRecord( 'postType', 'page', newRecord.id, {
				title: newTitle,
			} );
			await saveEditedEntityRecord( 'postType', 'page', newRecord.id );

			setPage( {
				type: newRecord.type,
				slug: newRecord.slug,
				path: getPathAndQueryString( newRecord.link ),
				context: {
					postType: newRecord.type,
					postId: newRecord.id,
				},
			} );
		} catch ( e ) {
			createErrorNotice( __( 'Could not create new page', 'kubio' ) );
		}
	}, [
		setPage,
		onAction,
		onClose,
		saveEntityRecord,
		createErrorNotice,
		editEntityRecord,
	] );
	useEffect( () => {
		onNewPage();
	}, [] );
	return <></>;
} );

const DisabledPageNotice = memo( ( props ) => {
	return (
		<NoticeText
			description={ __(
				'This content can be imported only on a page',
				'kubio'
			) }
			actionLabel={ __( 'Create new page', 'kubio' ) }
			NoticeActionComponent={ DisabledPageAction }
			{ ...props }
		/>
	);
} );

export { DisabledPageNotice };
