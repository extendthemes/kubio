import { __ } from '@wordpress/i18n';
import {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import _ from 'lodash';
import { useDispatch, useSelect } from '@wordpress/data';
import { TEMPLATE_STORE_NAME } from '@kubio/core';
import { useModalPages } from '../../../../../index';
import { useKubioNotices } from '@kubio/core';
import { STORE_KEY } from '@kubio/constants';
import { getPathAndQueryString } from '@wordpress/url';
import { useSetGlobalSessionProp } from '@kubio/editor-data';

const SingleNoticeActionComponent = memo( ( { onAction, firstPost } ) => {
	const actionCalled = useRef( false );

	const { createErrorNotice } = useKubioNotices();
	const { setTemplate = _.noop } = useDispatch( 'kubio/edit-site' ) || {};
	const setReady = useSetGlobalSessionProp( 'ready' );
	const { onClose } = useModalPages();

	const { setPage } = useDispatch( STORE_KEY );

	const onLinkClick = useCallback( () => {
		if ( actionCalled.current || ! firstPost ) {
			return;
		}

		//in case the user presses the action button multiple times
		actionCalled.current = true;

		setReady( false );

		onAction();
		//setShowLoadingOverlay(true);
		onClose();
		setPage( {
			type: firstPost.type,
			slug: firstPost.slug,
			path: getPathAndQueryString( firstPost.link ),
			context: {
				postType: firstPost.type,
				postId: firstPost.id,
			},
		} );
	}, [ firstPost, setTemplate, onAction, actionCalled, onClose, setReady ] );

	useEffect( () => {
		onLinkClick();
	}, [] );

	return <></>;
} );
export { SingleNoticeActionComponent };
