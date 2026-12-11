<?php

use Kubio\Flags;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_set_activation_flags() {
	Flags::setSetting( 'editorUIVersion', 2 );
	Flags::setSetting( 'editorMode', 'advanced' );
	Flags::setSetting( 'featuresVersion', apply_filters( 'kubio/featuresVersion', 2 ) );

	//enable the fix for WordPress setting for blog as frontpage only for new users to not cause issues for current users
	Flags::setSetting( 'enableBlogAsFrontPageFromGeneralSettings', true );

	//Enable the fix for "0057672: [ Business pro template ] - When hovering the buttons the text is not visible anymore"
	//only for new users to not break frontend websites for old users. This happens only for users who use template gallery ->
	//page content. The logic is that old users either found a solution or did not like them and we care only for new users
	//who may encounter the issue
	Flags::setSetting( 'enableTypographyBodySelector', true );

	Flags::setSetting( 'allowSiteLeadsRecommendations', true );
}


add_action( 'kubio/after_activation', 'kubio_set_activation_flags' );

// the defaults of a new site only ( Kubio activated on it for the first time )
function kubio_set_first_activation_flags() {
	// the structure stays on block selection ( a site that had Kubio opens the block settings, like the old inspector )
	Flags::setSetting( 'kubio-show-block-settings-on-select-by-default', false );
}

add_action( 'kubio/after_first_activation', 'kubio_set_first_activation_flags' );
add_action( 'kubio/after_activation', '_kubio_set_fresh_site' );

//On Bluehost all the rest api return 404 and needs a flush permalink to fix it
add_action( 'kubio/after_activation', 'flush_rewrite_rules' );
add_action(
	'kubio/after_activation',
	function () {
		Flags::setSetting( 'aiWizardDescriptionOptional', true );
	}
);
