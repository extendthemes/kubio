import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { ToggleControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { BaseControl } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';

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
