<?php

namespace Kubio;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class NotificationsManager {
	/**
	 * Remote notifications were removed ( December 2026 ).
	 * Sites that ran an earlier version still have the twice-daily fetch scheduled and the feed cached:
	 * clear both once, in wp-admin.
	 */
	public static function clearLeftovers() {
		if ( ! is_admin() || get_option( 'kubio_remote_notifications_removed' ) ) {
			return;
		}

		$hook  = NotificationsManager::class . '::onSchedule';
		$found = wp_next_scheduled( $hook )
			|| false !== get_transient( 'kubio_remote_notifications' )
			|| false !== get_transient( 'kubio_pro_remote_notifications' );

		wp_clear_scheduled_hook( $hook );
		delete_transient( 'kubio_remote_notifications' );
		delete_transient( 'kubio_pro_remote_notifications' );

		// 'found': the site ran an earlier version ( the security incident notice reads it )
		update_option( 'kubio_remote_notifications_removed', $found ? 'found' : 'none' );
	}
}
