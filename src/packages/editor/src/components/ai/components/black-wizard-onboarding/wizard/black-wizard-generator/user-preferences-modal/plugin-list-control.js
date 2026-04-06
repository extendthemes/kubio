import {
	Modal,
	Button,
	CheckboxControl,
	BaseControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { onToggleAllowPluginToInstall } from '@kubio/utils';
import _ from 'lodash';

import {
	DEFAULT_PLUGIN_FOR_PURPOSE,
	THIRD_PARTY_PLUGINS_DETAILS,
} from '@kubio/constants';
import { walkBlockTree } from '@kubio/core';

const PluginListControl = ( { pluginsList, setPluginsList } ) => {
	if ( _.isEmpty( pluginsList ) ) {
		return <></>;
	}

	return (
		<div className="kubio-black-wizard-onboarding__user-preferences-modal__plugins">
			<BaseControl>
				<BaseControl.VisualLabel>
					{ __(
						'The following features will be installed:',
						'kubio'
					) }
				</BaseControl.VisualLabel>
				<div className="kubio-black-wizard-onboarding__user-preferences-modal__content__description">
					{ __(
						'The following plugins will be installed to add features that are needed for this type of website.',
						'kubio'
					) }
				</div>
				{ pluginsList.map( ( pluginItem, index ) => {
					const { label, checked, description } = pluginItem;
					const onChange = () => {
						const newPLuginsList = _.cloneDeep( pluginsList );
						_.set(
							newPLuginsList,
							`${ index }.checked`,
							! checked
						);
						setPluginsList( newPLuginsList );
					};
					return (
						<BaseControl key={ index }>
							<CheckboxControl
								__nextHasNoMarginBottom
								label={ label }
								onChange={ onChange }
								checked={ checked }
							/>
							<p className="kubio-black-wizard-onboarding__user-preferences-modal__checkbox-description ">
								{ description }
							</p>
						</BaseControl>
					);
				} ) }
			</BaseControl>
			<hr />
		</div>
	);
};
const getInitialPluginsList = ( sectionsBlocks ) => {
	const pluginNames =
		getPluginNamesRequiredForCurrentContent( sectionsBlocks );
	return pluginNames.map( ( name ) => {
		const label = THIRD_PARTY_PLUGINS_DETAILS?.[ name ]?.label || name;
		const description =
			THIRD_PARTY_PLUGINS_DETAILS?.[ name ]?.description || '';
		return {
			value: name,
			label,
			checked: true,
			description,
		};
	} );
};
const getPluginNamesRequiredForCurrentContent = ( sectionsBlocks ) => {
	const pluginsRequiredPerBlock = {
		'kubio/contact': DEFAULT_PLUGIN_FOR_PURPOSE.CONTACT_FORM,
		'kubio/subscribe-form': DEFAULT_PLUGIN_FOR_PURPOSE.SUBSCRIBE_FORM,
	};
	const blockNamesThatRequirePlugins = Object.keys( pluginsRequiredPerBlock );
	const pluginRequiredByContent = [];
	walkBlockTree( sectionsBlocks, ( block ) => {
		if ( blockNamesThatRequirePlugins?.includes( block?.name ) ) {
			const pluginName = pluginsRequiredPerBlock?.[ block?.name ];
			if (
				pluginName &&
				! pluginRequiredByContent.includes( pluginRequiredByContent )
			) {
				pluginRequiredByContent.push( pluginName );
			}
		}
	} );

	return pluginRequiredByContent;
};

//if the user don't want some recommended plugin disable it. The default is to install all the required plugins
const onDisablePluginInstallForUncheckedItems = ( pluginsList ) => {
	pluginsList.forEach( ( { checked, value } ) => {
		if ( checked ) {
			return;
		}
		const pluginName = value;
		onToggleAllowPluginToInstall( pluginName, false );
	} );
};
export {
	PluginListControl,
	getInitialPluginsList,
	onDisablePluginInstallForUncheckedItems,
};
