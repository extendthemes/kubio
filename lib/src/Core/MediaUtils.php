<?php

namespace Kubio\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class MediaUtils {
	protected static $attachmentsDetails = array();

	/**
	 * Returns the attachment details, or null when the id is not an existing attachment.
	 *
	 * WP_Post::get_instance() does not cache misses, so every attachment function called
	 * with a missing id (e.g. ids from predefined sections) runs a new query. The result
	 * is stored per request to query each id only once.
	 */
	public static function getAttachmentDetails( $id ) {
		$id = intval( $id );

		if ( ! $id ) {
			return null;
		}

		if ( array_key_exists( $id, static::$attachmentsDetails ) ) {
			return static::$attachmentsDetails[ $id ];
		}

		$details = null;
		$post    = get_post( $id );

		if ( $post && $post->post_type === 'attachment' ) {
			$details = array(
				'caption'  => wp_get_attachment_caption( $id ),
				'url'      => wp_get_attachment_url( $id ),
				'full_url' => wp_get_attachment_image_url( $id, 'full' ),
			);
		}

		static::$attachmentsDetails[ $id ] = $details;

		return $details;
	}
}
