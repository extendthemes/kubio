import { WithDataPathTypes, withComputedData } from '@kubio/core';
import {
	BordersAndRadiusWithPath,
	InlineLabeledControl,
	RangeWithUnitWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { FormToggle } from '@wordpress/components';

const WidgetListPanel = ( { computed, styledElement } ) => {
	const { toggleBullets, listStyle } = computed;

	const widgetItemOptions = {
		type: WithDataPathTypes.STYLE,
		style: styledElement,
	};
	return (
		<KubioPanelBody title={ __( 'Widget List', 'kubio' ) }>
			<InlineLabeledControl label={ __( 'Show bullets', 'kubio' ) }>
				<FormToggle
					label={ __( 'Show bullets', 'kubio' ) }
					checked={ listStyle !== 'none' }
					onChange={ toggleBullets }
				/>
			</InlineLabeledControl>
			<RangeWithUnitWithPath
				label={ __( 'List offset', 'kubio' ) }
				path={ 'margin.bottom' }
				min={ 0 }
				max={ 50 }
				withReset
				{ ...widgetItemOptions }
			/>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetItemOptions }
			/>
		</KubioPanelBody>
	);
};

export default withComputedData( ( dataHelper, ownProps ) => {
	return {
		toggleBullets: ( value ) => {
			dataHelper.setStyle(
				'listStyle',
				value.currentTarget.checked ? 'disc' : 'none',
				{ styledComponent: ownProps.styledElement }
			);
			dataHelper.setStyle(
				'padding.left',
				value.currentTarget.checked
					? 'revert'
					: { value: 0, unit: 'px' },
				{ styledComponent: ownProps.listElement }
			);
		},
		listStyle: dataHelper.getStyle( 'listStyle', 'default', {
			styledComponent: ownProps.styledElement,
		} ),
	};
} )( WidgetListPanel );
