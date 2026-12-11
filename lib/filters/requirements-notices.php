<?php

use Kubio\Core\Utils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function _kubio_requirements_not_met_notice() { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound -- internal helper, _kubio_ marks it private
	$has_valid_req       = Utils::validateRequirements();
	list($error_message) = _wp_die_process_input( $has_valid_req );

	$plugin_headers = get_plugin_data( KUBIO_ENTRY_FILE );
	$required_php = ! empty( $plugin_headers['RequiresPHP'] ) ? $plugin_headers['RequiresPHP'] : '';

	// translators: %s - php version e.g. 7.2
	$required_php = sprintf( esc_html__( 'PHP %1$s', 'kubio' ), $required_php );

	// translators: %s - WordPress version e.g. 5.0
	$required_wp         = sprintf( esc_html__( 'WordPress %1$s', 'kubio' ), KUBIO_MINIMUM_WP_VERSION );
	$requirement_message = '';

	if ( $has_valid_req->get_error_code() === 'plugin_wp_incompatible' ) {

			$requirement_message = $required_wp;
	}
	if ( $has_valid_req->get_error_code() === 'plugin_wp_php_incompatible' ) {
			$requirement_message = sprintf(
				// translators: %1$s and %2$s - PHP and WordPress versions version e.g. 5.0
				esc_html__( '%1$s and %2$s', 'kubio' ),
				$required_wp,
				$required_php
			);
	}

	if ( $has_valid_req->get_error_code() === 'plugin_php_incompatible' ) {
		$requirement_message = $required_php;
	}

	$kubio_previous_versions = Utils::getPluginVersions( true );
	$previous_version        = isset( $kubio_previous_versions['1.4.3'] ) ? $kubio_previous_versions['1.4.3'] : null;

	$kubio_rollback_message = sprintf(
					// translators: the placeholders are urls or a product name
		__( 'If you want to rollback to a previous version you can get it here: <a href="%1$s">%2$s</a>. You can follow this steps to manually install a Kubio: <a target="_blank" href="%3$s">Manual plugin update</a>', 'kubio' ),
		$previous_version ['url'],
		$previous_version ['named_version'],
		'https://kubiobuilder.com/documentation/how-to-manually-update-kubio'
	);

	$kubio_rollback_message = apply_filters( 'kubio/rollback/rollback_notice_message', $kubio_rollback_message );

	?>
	<div class="kubio-mrn">
		<div class="kubio-mrn-icon-holder">
		<div class="kubio-mrn-icon-wrapper">
			<?php kubio_print_logo_svg(); ?>
		</div>

		</div>
		<div class="kubio-mrn-content-wrapper">
			<h2>
			<?php

			echo esc_html(
				sprintf(
					// translators: %s required message. e.g. WordPress 6.0 and PHP 7.2
					__( 'Kubio Page Builder requires %s!', 'kubio' ),
					$requirement_message
				)
			);
			?>
			</h2>
			<?php echo wp_kses_post( $error_message ); ?>
			<p class="kubio-mrn-rollback-message">
			<?php echo wp_kses_post( $kubio_rollback_message ); ?>
			</p>
		</div>
	</div>
	<?php
}

/**
 * The requirements notice's style: enqueued with the admin notice, printed in the Kubio editor's wp_die() page.
 */
function kubio_requirements_notice_css() {
	return '
.kubio-mrn {
	display: flex;
	align-items: flex-start;
	padding: 12px 0;
}

.kubio-mrn svg {
	width: 20px;
	display: block;
	fill: #D63638;
}

.kubio-mrn-icon-wrapper {
	width: 60px;
	height: 60px;
	display: flex;
	align-items: center;
	background: rgb(214 ,54 ,56,.1);
	align-content: center;
	justify-items: center;
	justify-content: center;
	border-radius: 60px;
}

.kubio-mrn-icon-holder {padding-right: 12px;}
.kubio-mrn-content-wrapper h2,
.kubio-mrn-content-wrapper p{
	margin: 0;
	padding: 0;
}

.kubio-mrn-content-wrapper h2{
	margin-bottom: 10px;
}
.kubio-mrn-content-wrapper a {
	font-weight: 500;
}
';
}

add_action(
	'init',
	function () {
		$has_valid_req = Utils::validateRequirements();

		if ( is_wp_error( $has_valid_req ) ) {
			add_action(
				'admin_enqueue_scripts',
				function () {
					// no file: a handle only to carry the inline style
					wp_register_style( 'kubio-requirements-notice', false, array(), KUBIO_VERSION );
					wp_enqueue_style( 'kubio-requirements-notice' );
					wp_add_inline_style( 'kubio-requirements-notice', kubio_requirements_notice_css() );
				}
			);

			kubio_add_dismissable_notice(
				'kubio_requirements_notice',
				'_kubio_requirements_not_met_notice',
				1, // set time limit to a small amount to always display the notice
				array(),
				'notice-error'
			);
		}
	},
	5
);
