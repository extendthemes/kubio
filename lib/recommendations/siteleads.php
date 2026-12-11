<?php

use Kubio\PluginsManager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_is_siteleads_plugin_active() {
	return class_exists( '\SiteLeads\Constants' );
}
function kubio_is_siteleads_pro_plugin_installed() {
	return PluginsManager::getInstance()->isPluginInstalled( 'siteleads-pro' );
}
function kubio_is_siteleads_plugin_installed() {
	return PluginsManager::getInstance()->isPluginInstalled( 'siteleads' ) || kubio_is_siteleads_pro_plugin_installed();
}



function kubio_get_siteleads_widgets() {
	if ( ! kubio_is_siteleads_plugin_active() ) {
		return array();
	}
	if ( ! class_exists( '\SiteLeads\Features\Widgets\FCWidgetsManager' )
		|| ! method_exists( '\SiteLeads\Features\Widgets\FCWidgetsManager', 'getWidgetListOptions' ) ) {
		return array();
	}

	return \SiteLeads\Features\Widgets\FCWidgetsManager::getWidgetListOptions();
}
