import { __ } from '@wordpress/i18n';
import {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import _ from 'lodash';
import { useDispatch, useSelect } from '@wordpress/data';
import { TEMPLATE_STORE_NAME, useKubioNotices } from '@kubio/core';
import { useModalPages } from '../../../../index';
import { useSetGlobalSessionProp } from '@kubio/editor-data';

const NoticeActionComponent = memo(
	( { onAction, templateSlug, thirdPartyUrl = null } ) => {
		const actionCalled = useRef( false );
		const { storeData } = useSelect( ( select ) => {
			const { storeData: templateStoreData = {} } =
				select( TEMPLATE_STORE_NAME )?.getTemplateData();

			return {
				storeData: templateStoreData,
			};
		}, [] );
		const { createErrorNotice } = useKubioNotices();
		const { setTemplate = _.noop } = useDispatch( 'kubio/edit-site' ) || {};
		const setReady = useSetGlobalSessionProp( 'ready' );
		const { onClose } = useModalPages();

		const onRedirectToThirdPartUrl = useCallback( () => {
			if ( ! thirdPartyUrl ) {
				createErrorNotice(
					__( 'Could not redirect to the page you selected', 'kubio' )
				);
				return;
			}

			//Tried using normal js redirect. But wordpress redirects you to the login page when you do this. I saw that using
			//a normal link works ok
			const a = document.createElement( 'a' );
			a.setAttribute( 'href', thirdPartyUrl );
			document.body.append( a );
			a.click();
		}, [ thirdPartyUrl, createErrorNotice ] );

		const template = useMemo( () => {
			const templates = storeData?.templates || [];
			const getSlugFromTemplate = ( item ) => {
				const templateIdParts = item?.id?.split( '//' );
				return _.get( templateIdParts, '[1]' );
			};
			//for blog. It can have home, index
			if ( Array.isArray( templateSlug ) ) {
				let priorityTemplate = null;

				//The templates provided in the templateSlugs are from lowest priority to highest. So we reverse to find the
				//first from the right side.
				const orderedTemplatesSlugs = _.reverse( templateSlug );
				//use the slug list a priority for the templates
				orderedTemplatesSlugs.forEach( ( slugCandidate ) => {
					if ( priorityTemplate ) {
						return;
					}
					const foundTemplate = templates.find( ( item ) => {
						const slug = getSlugFromTemplate( item );
						return slug === slugCandidate;
					} );
					if ( foundTemplate ) {
						priorityTemplate = foundTemplate;
					}
				} );

				return priorityTemplate;
			}
			return templates.find( ( item ) => {
				const slug = getSlugFromTemplate( item );
				return slug === templateSlug;
			} );
		}, [ storeData?.templates ] );

		const onLinkClick = useCallback( () => {
			if ( actionCalled.current ) {
				return;
			}

			//in case the user presses the action button multiple times
			actionCalled.current = true;

			setReady( false );

			onAction();
			//setShowLoadingOverlay(true);
			onClose();
			if ( template ) {
				setTemplate( template.id, template.slug, true );
			} else {
				onRedirectToThirdPartUrl();
			}
		}, [
			template,
			setTemplate,
			onAction,
			actionCalled,
			onClose,
			setReady,
		] );

		useEffect( () => {
			onLinkClick();
		}, [] );

		return <></>;
	}
);
export { NoticeActionComponent };
