import { ControlNotice, RangeWithUnitControl } from '@kubio/controls';
import { useGlobalDataStyle } from '@kubio/global-data';
import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

function GlobalEffectsPanel() {
	const { globalStyle, getStyleDefaultGlobalValue } = useGlobalDataStyle();
	const defaultOptions = {
		styledComponent: 'transition',
	};

	const getPropValue = ( path, fallback, options ) =>
		globalStyle.getStyle( path, fallback, {
			...defaultOptions,
			...options,
		} );

	const setPropValue = ( path, value, options ) =>
		globalStyle.setStyle( path, value, {
			...defaultOptions,
			...options,
		} );
	const unsetPropValue = ( path, options ) => {
		const mergedOptions = {
			...defaultOptions,
			...options,
		};
		const defaultValue = getStyleDefaultGlobalValue( path, mergedOptions );
		if ( defaultValue ) {
			globalStyle.setStyle( path, defaultValue, mergedOptions );
		} else {
			globalStyle.setStyle( path, null, {
				...mergedOptions,
				unset: true,
			} );
		}
	};
	return (
		<>
			<PanelBody initialOpen={ true } title={ __( 'Effects', 'kubio' ) }>
				<RangeWithUnitControl
					label={ __( 'Transition Duration', 'kubio' ) }
					value={ getPropValue( 'transition.duration', {
						unit: 's',
					} ) }
					onChange={ ( value ) =>
						setPropValue( 'transition.duration', value )
					}
					onReset={ () => unsetPropValue( 'transition.duration' ) }
					min={ 0 }
					max={ 5 }
					step={ 0.01 }
				/>
			</PanelBody>
		</>
	);
}

export const EffectsSettings = () => {
	const isKubioTheme = useSelect( ( select ) => {
		return select( 'kubio/edit-site' )?.getSettings()?.isKubioTheme || null;
	} );

	return (
		<>
			<GlobalEffectsPanel />
			{ ! isKubioTheme && (
				<ControlNotice
					className={ 'notice-general-settings' }
					content={ __(
						'These settings are applied to Kubio blocks and the blocks within.',
						'kubio'
					) }
				/>
			) }
		</>
	);
};
