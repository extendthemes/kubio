<?php

use Kubio\Flags;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter(
	'kubio/admin-page/info_page_tabs',
	function ( $tabs ) {
		if ( ! Flags::getSetting( 'enableAICapabilities', false ) ) {
			return $tabs;
		}

		$tabs = array_merge(
			$tabs,
			array(
				'ai-info' => array(
					'type'        => 'page',
					'label'       => __( 'Kubio AI', 'kubio' ),
					'tab-partial' => __DIR__ . '/partials/main.php',
					'subtitle'    => __( 'Build smarter & faster with Kubio AI', 'kubio' ),
				),
			)
		);

		return $tabs;
	}
);
