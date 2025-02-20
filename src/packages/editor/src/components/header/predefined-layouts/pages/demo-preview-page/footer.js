import { memo, useCallback, useMemo, useState } from '@wordpress/element';
import { ModalLayout } from '../../modal-layout';
import { Button, Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useDemoPartsImport } from './demo-part-importer';

import { whatToImportValues, whatToImportOptions } from '../../config';
import _ from 'lodash';
import { ProCheckboxControl, ProRadioControl } from '@kubio/controls';
import { ProItem, ProModalTextContext } from '@kubio/pro';
import { useDemoPartsList } from './use-demo-parts-list';
import { useDemoSitesData } from '../../contexts';
import { useCheckDisabledImport } from './use-check-disabled-import';
import { PredefinedLayoutsInnerModal } from '../../common';
import classnames from 'classnames';
import { useSelect } from '@wordpress/data';
import { ImportPopup } from './import-popup';
import { DisabledPageModal } from './disabled-page-modal';

const Footer = memo( () => {
	const { selectedDemoPart } = useDemoPartsList();
	const [ showImportModal, setShowImportModal ] = useState( false );
	const [ showDisabledPageModal, setShowDisabledPageModal ] =
		useState( false );

	const onImportModalClose = useCallback( () => {
		setShowImportModal( false );
	}, [ setShowImportModal ] );
	const { currentDemoSite, setShowDemoSiteImportPage } = useDemoSitesData();
	const {
		importDemoPart,
		isImporting,
		whatToImport,
		setWhatToImport,
		// whereToApplyChanges,This header comes with a different color scheme
		// setWhereToApplyChanges,
	} = useDemoPartsImport();

	const { isDisabled } = useCheckDisabledImport();
	const { type: selectedDemoPartType, isPro: demoPartIsPro } =
		selectedDemoPart || {};

	const { isClassicTemplate } = useSelect( ( select ) => {
		const { getTemplateId = _.noop } = select( 'kubio/edit-site' ) || {};

		//when you navigate directly to a template the getPage() function does not return a context.
		const templateId = getTemplateId();
		const isClassicTemplate = ! templateId;
		return {
			isClassicTemplate,
		};
	} );

	const selectedDemoPartIsTemplate = selectedDemoPartType === 'template';

	const currentTemplateIsClassic =
		selectedDemoPartIsTemplate && isClassicTemplate;

	const isFreeBuild = useMemo( () => {
		let isFreeBuild = true;

		return isFreeBuild;
	}, [] );

	const showProBadgeForPageImport = isFreeBuild && demoPartIsPro;

	const PageImportTag = showProBadgeForPageImport ? ProItem : Button;

	const showProBadgeForFullSiteImport = isFreeBuild && currentDemoSite?.isPro;

	const FullSiteImportTag = showProBadgeForFullSiteImport ? ProItem : Button;

	let importButtonExtraProps = {};

	//We add the urlArgs this way because the button is not always pro item. If you add this args to the normal button
	//react will throw some error because these props will be added as html attributes
	if ( showProBadgeForPageImport ) {
		importButtonExtraProps = {
			urlArgs: {
				source: 'templates_gallery',
				content: currentDemoSite?.label,
			},
		};
	}

	let fullSiteButtonExtraProps = {};

	if ( showProBadgeForFullSiteImport ) {
		fullSiteButtonExtraProps = {
			urlArgs: {
				source: 'templates_gallery',
				content: currentDemoSite?.label,
			},
		};
	}

	const onImportFullStarterSite = useCallback( () => {
		setShowDemoSiteImportPage( true );
	}, [ setShowDemoSiteImportPage ] );

	const onImportContent = useCallback( () => {
		setWhatToImport( whatToImportValues.content );
		setTimeout( () => {
			importDemoPart();
		}, 0 );
	}, [ setWhatToImport, importDemoPart ] );

	const onImportFullPage = useCallback( () => {
		setWhatToImport( whatToImportValues.wholePage );
		setTimeout( () => {
			importDemoPart();
		}, 0 );
	}, [ setWhatToImport, importDemoPart ] );

	const onClickOnImport = useCallback( () => {
		if ( ! isDisabled ) {
			setShowImportModal( true );
			return;
		}

		setShowDisabledPageModal( true );
	}, [ isDisabled, setShowImportModal, setShowDisabledPageModal ] );

	return (
		<>
			<ModalLayout.Page.Footer>
				<div
					className={ classnames(
						'kubio-predefined-layouts__preview-page__footer d-flex w-100 align-items-center justify-content-end'
					) }
				>
					<div className="kubio-predefined-layouts__preview-page__footer__buttons">
						<ProModalTextContext.Provider
							value={ __(
								'This page is only available in the PRO version of Kubio. Please select a free page to import or upgrade to the PRO version.',
								'kubio'
							) }
						>
							<PageImportTag
								tag={ Button }
								isPrimary
								onClick={ onClickOnImport }
								isBusy={ isImporting }
								{ ...importButtonExtraProps }
								propPopoverClass="kubio-pro-popover-large"
							>
								{ __( 'Import', 'kubio' ) }
							</PageImportTag>
						</ProModalTextContext.Provider>
						<ProModalTextContext.Provider
							value={ __(
								'This starter site is only available in the PRO version of Kubio. Please select a free starter site to import or upgrade to the PRO version.',
								'kubio'
							) }
						>
							<FullSiteImportTag
								tag={ Button }
								isSecondary
								onClick={ onImportFullStarterSite }
								{ ...fullSiteButtonExtraProps }
							>
								{ __( 'Import full starter site', 'kubio' ) }
							</FullSiteImportTag>
						</ProModalTextContext.Provider>
					</div>
				</div>
			</ModalLayout.Page.Footer>
			{ showImportModal && (
				<ImportPopup
					currentTemplateIsClassic={ currentTemplateIsClassic }
					currentDemoSite={ currentDemoSite }
					selectedDemoPart={ selectedDemoPart }
					isFreeBuild={ isFreeBuild }
					onClose={ onImportModalClose }
					onImportContent={ onImportContent }
					onImportFullPage={ onImportFullPage }
					onImportStarterSite={ onImportFullStarterSite }
				/>
			) }
			{ showDisabledPageModal && (
				<DisabledPageModal
					onClose={ () => setShowDisabledPageModal( false ) }
				/>
			) }
		</>
	);
} );

export { Footer };
