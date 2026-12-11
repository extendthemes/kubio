<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<div id="kubio-website-starter"></div>
<?php

wp_enqueue_script( 'kubio-editor' );
wp_add_inline_script(
	'kubio-admin-area',
	sprintf(
		'wp.domReady( function() { kubio.adminArea.initSiteWizard(  %s );	} );',
		wp_json_encode(
			array()
		)
	),
	'after'
);

