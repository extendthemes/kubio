import { memo, useCallback, useMemo } from '@wordpress/element';
import { ModalLayout } from '../../modal-layout';
import { Button, Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import _ from 'lodash';

import { ProItem } from '@kubio/pro';

import { useDemoSitesData } from '../../contexts';
import { useSelect } from '@wordpress/data';

import { useResetUndoStack, useUnloadStoreEntities } from '@kubio/core';

const Footer = memo( () => {
	const { currentDemoSite, setShowDemoSiteImportPage } = useDemoSitesData();

	const { baseUrl } = useSelect( ( select ) => {
		const { url } =
			select( 'core' ).getEntityRecord( 'root', 'site' ) || {};
		return {
			baseUrl: url,
		};
	}, [] );

	const resetEntities = useUnloadStoreEntities();
	const resetUndoStack = useResetUndoStack();

	const onResetPage = useCallback( () => {
		resetEntities();
		resetUndoStack();
	}, [ resetEntities, resetUndoStack ] );

	const isFreeBuild = useMemo( () => {
		let isFreeBuild = true;

		return isFreeBuild;
	}, [] );

	const showProBadgeForFullSiteImport = isFreeBuild && currentDemoSite?.isPro;

	const FullSiteImportTag = showProBadgeForFullSiteImport ? ProItem : Button;

	const onCancel = useCallback( () => {
		setShowDemoSiteImportPage( false );
	}, [ setShowDemoSiteImportPage ] );

	const onImport = useCallback( async () => {
		const demoSlug = currentDemoSite?.slug;
		if ( ! demoSlug ) {
			return;
		}

		const adminUrl = new URL( `${ baseUrl }/wp-admin/admin.php` );
		const urlParams = adminUrl.searchParams;
		urlParams.set( 'page', 'kubio-get-started' );
		urlParams.set( 'tab', 'demo-sites' );
		urlParams.set( 'import', currentDemoSite?.slug );

		const importUrl = adminUrl.toString();

		//discard any changes to not stop the user from being redirected to the import page. If the user has any changes
		//and he wants to leave the page a popup will show up that ask the users if he's sure. If the user wants to import
		//the whole template no need to handle if the user wants to save the changes because any changed he did will be removed
		//by the import. So to make the experience smother we discard the changes to not stop the user from import
		onResetPage();
		document.location.href = importUrl;
	}, [ currentDemoSite ] );

	return (
		<>
			<ModalLayout.Page.Footer>
				<div className=" d-flex w-100 justify-content-end align-items-center">
					<Button isSecondary onClick={ onCancel }>
						{ __( 'Cancel', 'kubio' ) }
					</Button>
					<FullSiteImportTag
						tag={ Button }
						isPrimary
						urlArgs={ {
							source: 'templates_gallery',
							content: currentDemoSite?.label,
						} }
						onClick={ onImport }
					>
						{ __( 'Import full starter site', 'kubio' ) }
					</FullSiteImportTag>
				</div>
			</ModalLayout.Page.Footer>
		</>
	);
} );

export { Footer };
