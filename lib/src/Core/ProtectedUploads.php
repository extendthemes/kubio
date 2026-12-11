<?php

namespace Kubio\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Private files Kubio keeps on disk ( e.g. the deactivation backup ): a folder under uploads/kubio whose name ends in a
 * random token kept in the database, so it can't be guessed, with an index.php and a deny-all .htaccess inside it.
 * The files in it get random names too.
 */
class ProtectedUploads {

	const TOKENS_OPTION = 'kubio_protected_folders';

	/**
	 * The protected folder for $name ( uploads/kubio/<name>-<token> ), created on the first call.
	 *
	 * @param string $name   A short name, e.g. 'backups'.
	 * @param bool   $create False to only look the folder up ( to read or delete a file ): nothing is created, and a
	 *                       folder that was never made is a WP_Error.
	 * @return string|\WP_Error The folder path, no trailing slash.
	 */
	public static function getFolder( $name, $create = true ) {
		$name   = sanitize_key( $name );
		$tokens = get_option( static::TOKENS_OPTION, array() );
		$tokens = is_array( $tokens ) ? $tokens : array();

		if ( empty( $tokens[ $name ] ) && ! $create ) {
			return new \WP_Error( 'kubio_protected_folder_missing', __( 'The Kubio folder does not exist yet.', 'kubio' ) );
		}

		if ( empty( $tokens[ $name ] ) ) {
			$tokens[ $name ] = strtolower( wp_generate_password( 24, false ) );
			update_option( static::TOKENS_OPTION, $tokens, false );
		}

		$upload_dir = wp_upload_dir( null, false );
		if ( ! empty( $upload_dir['error'] ) ) {
			return new \WP_Error( 'kubio_uploads_unavailable', $upload_dir['error'] );
		}

		$root   = untrailingslashit( wp_normalize_path( $upload_dir['basedir'] ) ) . '/kubio';
		$folder = "{$root}/{$name}-{$tokens[ $name ]}";

		if ( ! $create ) {
			return $folder;
		}

		if ( ! wp_mkdir_p( $folder ) ) {
			return new \WP_Error( 'kubio_protected_folder', __( 'Unable to create the Kubio folder in the uploads directory.', 'kubio' ) );
		}

		// uploads/kubio itself stays public ( it can hold public files ), it only gets no directory listing
		static::putIfMissing( "{$root}/index.php", "<?php\n// Silence is golden.\n" );
		static::putIfMissing( "{$folder}/index.php", "<?php\n// Silence is golden.\n" );
		static::putIfMissing(
			"{$folder}/.htaccess",
			"# Apache 2.4\n<IfModule mod_authz_core.c>\n\tRequire all denied\n</IfModule>\n# Apache 2.2\n<IfModule !mod_authz_core.c>\n\tOrder deny,allow\n\tDeny from all\n</IfModule>\n"
		);

		return $folder;
	}

	/**
	 * A file name nobody can guess: <prefix>-<random>.<extension>.
	 */
	public static function randomFileName( $prefix, $extension ) {
		return sanitize_file_name( $prefix . '-' . strtolower( wp_generate_password( 20, false ) ) . '.' . $extension );
	}

	/**
	 * @return bool
	 */
	public static function putContents( $file, $content ) {
		$filesystem = static::filesystem( dirname( $file ) );

		return $filesystem ? (bool) $filesystem->put_contents( $file, $content, FS_CHMOD_FILE ) : false;
	}

	/**
	 * @return string|false
	 */
	public static function getContents( $file ) {
		$filesystem = static::filesystem( dirname( $file ) );

		if ( ! $filesystem || ! $filesystem->is_readable( $file ) ) {
			return false;
		}

		return $filesystem->get_contents( $file );
	}

	private static function putIfMissing( $file, $content ) {
		if ( ! file_exists( $file ) ) {
			static::putContents( $file, $content );
		}
	}

	/**
	 * WordPress's filesystem, only when it writes directly ( no FTP credentials to ask for in the middle of a request ).
	 *
	 * @return \WP_Filesystem_Base|null
	 */
	private static function filesystem( $context ) {
		global $wp_filesystem;

		if ( $wp_filesystem instanceof \WP_Filesystem_Direct ) {
			return $wp_filesystem;
		}

		if ( ! function_exists( 'get_filesystem_method' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}

		if ( 'direct' !== get_filesystem_method( array(), $context ) || ! WP_Filesystem( false, $context ) ) {
			return null;
		}

		return $wp_filesystem instanceof \WP_Filesystem_Direct ? $wp_filesystem : null;
	}
}
