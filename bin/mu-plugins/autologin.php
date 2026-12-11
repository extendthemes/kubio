<?php
/**
 * Plugin Name: Kubio dev autologin
 * Description: Local wp-env sites only. Add ?kubio-dev-autolog=1 to any URL to be logged in as the first administrator, then redirected to the same URL without it. The browser checks use it to skip the login form.
 *
 * Mapped into wp-content/mu-plugins by the .wp-env*.json configs. Never part of the plugin: bin/ is left out of the release.
 */

add_action(
	'init',
	function () {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a local test site helper, no form
		if ( empty( $_GET['kubio-dev-autolog'] ) || wp_get_environment_type() !== 'local' ) {
			return;
		}

		$admins = get_users(
			array(
				'role'    => 'administrator',
				'orderby' => 'ID',
				'order'   => 'ASC',
				'number'  => 1,
			)
		);

		if ( $admins && get_current_user_id() !== $admins[0]->ID ) {
			wp_set_current_user( $admins[0]->ID );
			wp_set_auth_cookie( $admins[0]->ID, true );
		}

		// the cookie only counts from the next request
		wp_safe_redirect( remove_query_arg( 'kubio-dev-autolog' ) );
		exit;
	},
	0
);
