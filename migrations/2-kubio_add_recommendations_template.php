<?php

use Kubio\Core\Importer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_add_recommendations_template() {
	kubio_import_recommendation_page_post_type_template(true);
}
