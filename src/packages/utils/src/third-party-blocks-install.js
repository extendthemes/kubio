import {
	THIRD_PARTY_PLUGINS,
	DEFAULT_PLUGIN_FOR_PURPOSE,
} from '@kubio/constants';
import _ from 'lodash';

const pluginsRejectedByUser = {};

const onToggleAllowPluginToInstall = ( pluginName, value ) => {
	if ( value ) {
		_.unset( pluginsRejectedByUser, pluginName );
	} else {
		_.set( pluginsRejectedByUser, pluginName, true );
	}
};
const getCanInstallPlugin = ( pluginName ) => {
	const pluginIsReject = _.get( pluginsRejectedByUser, pluginName );
	return ! pluginIsReject;
};

const getCanInstallContactForm = () => {
	return getCanInstallPlugin( DEFAULT_PLUGIN_FOR_PURPOSE.CONTACT_FORM );
};

const getCanInstallSubscribeForm = () => {
	return getCanInstallPlugin( DEFAULT_PLUGIN_FOR_PURPOSE.SUBSCRIBE_FORM );
};

const onToggleContactFormToInstall = ( value ) => {
	onToggleAllowPluginToInstall(
		DEFAULT_PLUGIN_FOR_PURPOSE.CONTACT_FORM,
		value
	);
};

export {
	onToggleAllowPluginToInstall,
	onToggleContactFormToInstall,
	getCanInstallPlugin,
	getCanInstallContactForm,
	getCanInstallSubscribeForm,
};
