<?php

use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * This function adds an action which hooks into admin_notices and creates a dismissible notices via AJAX.
 *
 * @param string $name
 * @param callable $callback
 * @param integer $repeat_after - use 0 to disable the reappearance time limit
 * @param array $params
 * @param string $classes
 * @return void
 */
function kubio_add_dismissable_notice( $name, $callback, $repeat_after = 0, $params = array(), $classes = '' ) {

	if ( kubio_dismissable_notice_is_dismissed( $name, $repeat_after ) ) {
		return;
	}
	add_action(
		'admin_notices',
		function () use ( $name, $params, $callback, $classes ) {
			// the dismissed state is site-wide: only the users who manage the site see and dismiss these notices
			if ( ! current_user_can( 'manage_options' ) ) {
				return;
			}

			$id   = 'kubio-notice-' . uniqid();
			$data = array(
				'id'   => $id,
				'name' => $name,
			);
			?>
				<div data-kubio-notice-id="<?php echo esc_attr( $id ); ?>" class="kubio-notice notice is-dismissible <?php echo esc_attr( $classes ); ?>">
					<?php call_user_func( $callback, $params ); ?>
					<?php
					// the dismiss click: jQuery and ajaxurl are on every admin page, no wp-util just for this
					wp_print_inline_script_tag(
						sprintf(
							'jQuery(function($){ var data = %1$s; $(document).on("click", "[data-kubio-notice-id=" + data.id + "] .notice-dismiss", function(){ $.post(window.ajaxurl, { action: "kubio-dismissable-notice--dismiss", kubio_notice_name: data.name, _wpnonce: %2$s }); }); });',
							wp_json_encode( $data ),
							wp_json_encode( wp_create_nonce( 'kubio-dismissable-notice--dismiss-nonce' ) )
						)
					);
					?>
				</div>

				<?php

				$notices = get_option( '_kubio_dismissable_notices', array() );
				if ( 0 !== Arr::get( $notices, "{$name}.dismiss_time", null ) ) {
					$notices[ $name ] = array( 'dismiss_time' => 0 );
					update_option( '_kubio_dismissable_notices', $notices );
				}
		}
	);
}

/**
 * This is an ajax callback which marks notices as dismissed.
 *
 * @return void
 */
function _kubio_dismiss_dismissable_notice() { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound -- internal helper, _kubio_ marks it private
	check_ajax_referer( 'kubio-dismissable-notice--dismiss-nonce' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( null, 403 );
	}

	$notice  = isset( $_REQUEST['kubio_notice_name'] ) ? sanitize_key( wp_unslash( $_REQUEST['kubio_notice_name'] ) ) : '';
	$notices = get_option( '_kubio_dismissable_notices', array() );

	if ( $notice && Arr::exists( $notices, $notice ) ) {
		$notices[ $notice ] = array( 'dismiss_time' => time() );
		update_option( '_kubio_dismissable_notices', $notices );
	}
}

/**
 * Checks if a named Kubio notice is dismissed at this moment.
 * @param $name
 * @param $repeat_after
 * @return bool
 */
function kubio_dismissable_notice_is_dismissed( $name, $repeat_after = 0 ) {
	$notices = get_option( '_kubio_dismissable_notices', array() );

	if ( Arr::has( $notices, $name ) ) {

		$dismissed_time = Arr::get( $notices, "{$name}.dismiss_time", 0 );

		if ( $repeat_after === 0 && $dismissed_time !== 0 ) {
			return true;
		}

		if ( $dismissed_time && time() < $dismissed_time + $repeat_after ) {
			return true;
		}
	}
	return false;
}

add_action( 'wp_ajax_kubio-dismissable-notice--dismiss', '_kubio_dismiss_dismissable_notice' );
