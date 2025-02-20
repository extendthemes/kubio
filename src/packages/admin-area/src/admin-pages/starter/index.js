import { AIWizard, saveAiGeneralSettings } from '@kubio/ai';
import { useInitializeCloudPatterns } from '@kubio/block-patterns';
import { reactRender } from '@kubio/core';
import { registerEditSiteStore } from '@kubio/editor';
import { KubioLoader } from '@kubio/icons';
import { getBackendData } from '@kubio/utils';
import { Icon, Modal } from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { StrictMode, useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { importFreshSite } from './utils';
import { WelcomeStep } from './welcome-step';

const goToAdminPage = () => {
	window.location = getBackendData( 'admin_url' );
};

const SiteWizard = () => {
	const [ isLoading, setIsLoading ] = useState( false );

	const { saveEditedEntityRecord } = useDispatch( coreStore );
	const { dirtyEntityRecords } = useSelect( ( select ) => {
		const dirtyRecords =
			select( coreStore ).__experimentalGetDirtyEntityRecords();

		// Remove site object and decouple into its edited pieces.
		const dirtyRecordsWithoutSite = dirtyRecords.filter(
			( record ) => ! ( record.kind === 'root' && record.name === 'site' )
		);

		const siteEdits = select( coreStore ).getEntityRecordEdits(
			'root',
			'site'
		);

		const siteEditsAsEntities = [];
		for ( const property in siteEdits ) {
			siteEditsAsEntities.push( {
				kind: 'root',
				name: 'site',
				property,
			} );
		}
		const dirtyRecordsWithSiteItems = [
			...dirtyRecordsWithoutSite,
			...siteEditsAsEntities,
		];

		return {
			dirtyEntityRecords: dirtyRecordsWithSiteItems,
		};
	}, [] );

	useInitializeCloudPatterns();

	const stepsFilter = useCallback( ( steps ) => {
		const nextSteps = [
			{
				label: __( 'Welcome', 'kubio' ),
				name: 'start',
				component: WelcomeStep,
				skipNavigation: true,
			},
			...steps.filter( ( step ) => {
				return [
					'general-info',
					'contact-info',
					'final-step',
				].includes( step.name );
			} ),
		];

		return nextSteps;
	}, [] );

	const onFinish = useCallback(
		async ( wizardData ) => {
			const { siteContext } = wizardData;
			setIsLoading( true );
			await importFreshSite();
			await saveAiGeneralSettings( siteContext );
			for ( const dirtyEntityRecord of dirtyEntityRecords ) {
				await saveEditedEntityRecord(
					dirtyEntityRecord.kind,
					dirtyEntityRecord.name,
					dirtyEntityRecord.key
				);
			}
			window.location = addQueryArgs(
				getBackendData( 'kubioEditorURL' ),
				{
					'generate-ai-frontpage': true,
				}
			);
		},
		[ dirtyEntityRecords, saveEditedEntityRecord ]
	);

	return (
		<>
			{ isLoading && (
				<div className="kubio-starter-loader">
					<div className="kubio-starter-loader_content-wrapper">
						<Icon icon={ KubioLoader } />
						<p>{ __( 'Finishing setup…', 'kubio' ) }</p>
					</div>
				</div>
			) }
			{ ! isLoading && (
				<AIWizard
					isSetup={ false }
					isFrontPage={ true }
					stepsFilter={ stepsFilter }
					startStep={ 'start' }
					modalTitle={ __( 'Kubio Website starter', 'kubio' ) }
					finishLabel={ __( 'Generate', 'kubio' ) }
					onCancel={ goToAdminPage }
					onFinish={ onFinish }
				/>
			) }
		</>
	);
};

export const initSiteWizard = async ( args = {} ) => {
	registerEditSiteStore( {} );

	reactRender(
		<StrictMode>
			<SiteWizard />
		</StrictMode>,
		document.querySelector( '#kubio-website-starter' )
	);
};
