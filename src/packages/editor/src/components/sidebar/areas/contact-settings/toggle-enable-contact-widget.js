import { useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { ToggleControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { getBackendData } from '@kubio/utils';
import { useSetGlobalSessionProp } from '@kubio/editor-data';
import { BaseControl } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';

const ToggleEnableContactWidget = ( {
	widgetId,
	widgetIsEnabledProp,
	itemsList,
	activeWidgetData,
} ) => {
	const widgetIsEnabled = widgetIsEnabledProp;
	const { updateRecommendationSettings = _.noop } =
		useDispatch( 'kubio/recommendations' ) || {};
	const onToggleWidgetActiveState = ( newValue ) => {
		onUpdateWidgetEnableState( newValue );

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
	return (
		<BaseControl>
			<ToggleControl
				label={ __( 'Enable Contact Widget', 'kubio' ) }
				value={ widgetIsEnabled }
				onChange={ onToggleWidgetActiveState }
			/>
		</BaseControl>
	);
};

export { ToggleEnableContactWidget };
