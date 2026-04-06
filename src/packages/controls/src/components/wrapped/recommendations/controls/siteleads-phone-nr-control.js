import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { getBackendData } from '@kubio/utils';
import apiFetch from '@wordpress/api-fetch';
import { Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { InputControlWithPath } from '../../../../style-controls';
import { useFetchDataOnLoad } from '../hooks/use-fetch-data-on-load';
import { useSetGlobalSessionProp } from '@kubio/editor-data';
import { ToggleControl } from '../../../toggle-control/toggle-control';
import { useState } from '@wordpress/element';
import _ from 'lodash';
import { useDispatch } from '@wordpress/data';
import { BasePluginControlWrapper } from './base-plugin-control-wrapper';
import { GenericLoader, InstallingLoader } from '../components';
const SiteleadsControls = ( {
	computed,
	pluginData,
	bubbleChannel = 'phone',
} ) => {
	const {
		inited,
		fetchItemsList,
		pluginIsActive,
		isInstallingPlugin,
		isFetchingPluginData,
		pluginSlug,
	} = pluginData || {};
	const { recommendation } = computed;
	const siteleadsBlockPropsData = recommendation?.siteleads;
	const recommendationSettings = useSelect( ( select ) => {
		const { getRecommendationSettings } =
			select( 'kubio/recommendations' ) || {};

		return getRecommendationSettings?.();
	}, [] );

	const siteLeadsData = recommendationSettings?.siteleads;
	const currentWidget = _.get( siteLeadsData, 'widgetCurrentPage' );
	const itemsList = _.get( siteLeadsData, 'itemsList', [] );
	//for now use the first one as current widget

	const widgetId = currentWidget?.value;
	const widgetIsEnabled = currentWidget?.isEnabled;
	const phoneNr = siteleadsBlockPropsData?.[ bubbleChannel ]?.phoneNr;
	const allowSiteLeadsRecommendations = getBackendData(
		'allowSiteLeadsRecommendations'
	);
	const setRefreshSiteLeadsPreview = useSetGlobalSessionProp(
		'refreshSiteLeadsPreview',
		{}
	);

	useFetchDataOnLoad( {
		inited,
		pluginIsActive,
		fetchItemsList,
		itemsList,
	} );
	const onUpdateWidgetDataOnBlur = async () => {
		if (
			! widgetId ||
			! phoneNr ||
			! allowSiteLeadsRecommendations ||
			! currentWidget
		) {
			return;
		}

		const widgetIdExistsInList = ( itemsList || [] ).find(
			( item ) => item?.value === widgetId
		);

		//make sure the current widget still exists
		if ( ! widgetIdExistsInList ) {
			return;
		}
		const params = {
			[ bubbleChannel ]: {
				phoneNr,
			},
		};
		await updateSiteleadsWidgetData( {
			widgetId,
			params,
		} );

		setTimeout( () => {
			setRefreshSiteLeadsPreview( Math.random() );
		}, 100 );
	};

	if ( isInstallingPlugin ) {
		return <InstallingLoader pluginSlug={ pluginSlug } />;
	}
	if ( isFetchingPluginData ) {
		return <GenericLoader />;
	}

	return (
		<>
			<>
				<InputControlWithPath
					label={ __( 'Phone number', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path={ `recommendation.siteleads.${ bubbleChannel }.phoneNr` }
					onBlur={ onUpdateWidgetDataOnBlur }
					fieldType="tel"
					fieldPattern="^\+?[0-9][0-9\s\-]*$"
					//onChange={ handleIdentifierChange }
					placeholder="e.g., +1 555 123 4567"
				/>
				{ pluginIsActive &&
					widgetId &&
					currentWidget &&
					allowSiteLeadsRecommendations && (
						<>
							<EnableSiteLeadsWidgetToggle
								widgetId={ widgetId }
								widgetIsEnabledProp={ widgetIsEnabled }
								itemsList={ itemsList }
								activeWidgetData={ currentWidget }
							/>
						</>
					) }
				{ pluginIsActive && allowSiteLeadsRecommendations && (
					<EditLink widgetId={ widgetId } />
				) }
			</>
		</>
	);
};

const EnableSiteLeadsWidgetToggle = ( {
	widgetId,
	widgetIsEnabledProp,
	itemsList,
	activeWidgetData,
} ) => {
	const [ widgetIsEnabled, setWidgetIsEnabled ] =
		useState( widgetIsEnabledProp );

	const { updateRecommendationSettings = _.noop } =
		useDispatch( 'kubio/recommendations' ) || {};
	const onUpdateWidgetEnableState = async ( newValue ) => {
		try {
			await apiFetch( {
				path: addQueryArgs(
					'/kubio/v1/toggle_enable_siteleads_widget'
				),
				method: 'POST',
				data: {
					widgetId,
					enabled: newValue,
				},
			} );
			return true;
		} catch ( e ) {
			return false;
		}
	};
	const onToggleWidgetActiveState = async ( newValue ) => {
		setWidgetIsEnabled( newValue );
		await onUpdateWidgetEnableState( newValue );

		const newItemList = _.cloneDeep( itemsList );

		newItemList.forEach( ( item ) => {
			if ( item?.value === widgetId ) {
				item.isEnabled = newValue;
			}
		} );

		const recommendationChanges = {
			siteleads: {
				itemsList: newItemList,
			},
		};

		if ( activeWidgetData ) {
			const newActiveWidgetData = _.cloneDeep( activeWidgetData );
			newActiveWidgetData.isEnabled = newValue;
			_.set(
				recommendationChanges,
				'siteleads.widgetCurrentPage',
				newActiveWidgetData
			);
		}
		updateRecommendationSettings?.( recommendationChanges );

		setTimeout( () => {
			top?.kubioOnReloadClassicThemeIframeContent?.();
		}, 100 );
	};

	return (
		<ToggleControl
			label={ __( 'Enable Contact Widget', 'kubio' ) }
			value={ widgetIsEnabled }
			onChange={ onToggleWidgetActiveState }
		/>
	);
};

const EditLink = ( { widgetId } ) => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	let editLink;
	if ( widgetId ) {
		editLink = addQueryArgs( adminUrl, {
			page: 'siteleads',
			inner_page: 'channel-selection',
			widgetId,
			action: 'edit',
		} );
	} else {
		editLink = addQueryArgs( adminUrl, {
			page: 'siteleads',
		} );
	}

	return (
		<Button
			href={ editLink }
			target="_blank"
			className={ 'w-100  justify-content-center' }
			isPrimary
		>
			{ __( 'Manage Widget Settings', 'kubio' ) }
		</Button>
	);
};
export const updateSiteleadsWidgetData = async ( {
	widgetId,
	params = {},
} ) => {
	try {
		await apiFetch( {
			path: addQueryArgs( '/kubio/v1/update_siteleads_widget_data' ),
			method: 'POST',
			data: {
				widgetId,
				params,
			},
		} );
		return true;
	} catch ( e ) {
		return false;
	}
};

const useComputed = ( dataHelper ) => {
	return {
		recommendation: dataHelper.getAttribute( 'recommendation', {} ),
	};
};

const Component = compose( [ withComputedData( useComputed ) ] )(
	SiteleadsControls
);

export default Component;
