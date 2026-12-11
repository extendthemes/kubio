<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// read the option only when the filter is applied ( admin / editor ), not on every request
add_filter(
	'kubio/starter-sites/enabled',
	function ( $enabled ) {
		if ( get_option( '_kubio_is_siteground_imported', false ) ) {
			return false;
		}

		return $enabled;
	},
	0
);
