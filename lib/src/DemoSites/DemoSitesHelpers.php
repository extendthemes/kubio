<?php

namespace Kubio\DemoSites;

use Kubio\Core\Arr;
use Kubio\Core\ProtectedUploads;
use Kubio\Core\Utils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class DemoSitesHelpers {

	const IMPORT_TRANSIENT = 'kubio_importer_data';

	/**
	 * Check if the AJAX call is valid.
	 */
	public static function verifyAjaxCall() {
		check_ajax_referer( 'kubio-ajax-demo-site-verification', 'nonce' );

		// Check if user has the WP capability to import data.
		if ( ! current_user_can( 'import' ) ) {
			wp_die(
				wp_kses_post(
					sprintf(
					/* translators: %1$s - opening div and paragraph HTML tags, %2$s - closing div and paragraph HTML tags. */
						__( '%1$sYour user role isn\'t high enough. You don\'t have permission to import demo data.%2$s', 'kubio' ),
						'<div class="kubio-notice notice  notice-error"><p>',
						'</p></div>'
					)
				)
			);
		}
	}

	/**
	 * Set the transient with the current importer data.
	 *
	 * @param array $data Data to be saved to the transient.
	 */
	public static function setImportDataTransient( $data ) {
		set_transient( DemoSitesHelpers::IMPORT_TRANSIENT, $data, 0.1 * HOUR_IN_SECONDS );
	}

	/**
	 * A new file for the starter site content ( WXR ) of this import: a random name in the protected
	 * uploads/kubio/import-<token> folder ( no web access ). It is deleted when the import ends ( deleteImportFiles() ).
	 *
	 * @return string|\WP_Error
	 */
	private static function getImportFilePath() {
		$folder = ProtectedUploads::getFolder( 'import' );

		if ( is_wp_error( $folder ) ) {
			return $folder;
		}

		return $folder . '/' . ProtectedUploads::randomFileName( 'demo-site', 'wxr' );
	}

	/**
	 * Delete the WXR files of the imports: the finished one, and any left by an import that stopped half way.
	 */
	public static function deleteImportFiles() {
		$folder = ProtectedUploads::getFolder( 'import', false );

		if ( is_wp_error( $folder ) ) {
			return;
		}

		$files = glob( $folder . '/*.wxr' );

		foreach ( is_array( $files ) ? $files : array() as $file ) {
			wp_delete_file( $file );
		}
	}

	public static function extractImporterFilesFromSource( $source ) {

		// phpcs:disable PluginCheck.CodeAnalysis.Offloading.OffloadedContent -- rewrites the old S3 URL of the demo files to the CDN host, loads nothing itself
		if ( strpos( $source, 's3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com' ) !== false ) {
			$source = str_replace( 's3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com', 'static-assets.kubiobuilder.com', $source );
		}
		// phpcs:enable PluginCheck.CodeAnalysis.Offloading.OffloadedContent

		if ( empty( $source ) ) {
			return new \WP_Error(
				'missing_url',
				__( 'Missing URL for downloading a file!', 'kubio' )
			);
		}

		if ( ! filter_var( $source, FILTER_VALIDATE_URL ) && file_exists( $source ) ) {
			$content = file_get_contents( $source );
		} else {
			if ( ! filter_var( $source, FILTER_VALIDATE_URL ) ) {
				return new \WP_Error(
					'invalid_url',
					__( 'Invalid URL for downloading a file!', 'kubio' )
				);
			}
			// Get file content from the server.
			$response = wp_remote_get(
				$source,
				array(
					'timeout' => 30,
				)
			);

			// Test if the get request was not successful.
			if ( is_wp_error( $response ) || 200 !== $response['response']['code'] ) {
				// Collect the right format of error data (array or WP_Error).
				$response_error = static::getErrorMessageFromResponse( $response );

				return new \WP_Error(
					'download_error',
					sprintf( /* translators: %1$s and %3$s - strong HTML tags, %2$s - file URL, %4$s - br HTML tag, %5$s - error code, %6$s - error message. */
						__( 'An error occurred while fetching file from: %1$s%2$s%3$s!%4$sReason: %5$s - %6$s.', 'kubio' ),
						'<strong>',
						$source,
						'</strong>',
						'<br>',
						$response_error['error_code'],
						$response_error['error_message']
					) . '<br>'
				);
			}

			$content = wp_remote_retrieve_body( $response );

		}

		$path = static::getImportFilePath();
		if ( is_wp_error( $path ) ) {
			return $path;
		}

		$file_data = static::parseKDSContent( $content );
		if ( is_wp_error( $file_data ) ) {
			return $file_data;
		}
		$wxr_content = Arr::get( $file_data, 'content', '' );

		unset( $file_data['content'] );
		$import_options = $file_data;

		$wxr_path = static::writeFile( $wxr_content, $path );

		return array( $wxr_path, $import_options );
	}

	/**
	 * A .kds file is a serialized array ( the WXR content and the import options ): arrays and strings; only stdClass
	 * objects are built ( any other class named in the file never loads: it comes back as __PHP_Incomplete_Class, rejected ).
	 *
	 * @param string $content
	 *
	 * @return array|\WP_Error
	 */
	private static function parseKDSContent( $content ) {
		$file_data = is_string( $content ) ? Utils::maybeUnserializeSafe( $content ) : null;

		if ( ! is_array( $file_data ) || Utils::hasIncompleteObjects( $file_data ) || ! isset( $file_data['content'] ) || ! is_string( $file_data['content'] ) ) {
			return new \WP_Error( 'kubio_invalid_kds', __( 'The starter site file is not valid.', 'kubio' ) );
		}

		return $file_data;
	}

	public static function useUploadedKDSFile( $kds_file ) {

		$path = static::getImportFilePath();
		if ( is_wp_error( $path ) ) {
			return $path;
		}

		$content   = file_get_contents( $kds_file );
		$file_data = static::parseKDSContent( $content );
		if ( is_wp_error( $file_data ) ) {
			return $file_data;
		}
		$wxr_content = Arr::get( $file_data, 'content', '' );

		unset( $file_data['content'] );
		$import_options = $file_data;

		$wxr_path = static::writeFile( $wxr_content, $path );

		return array( $wxr_path, $import_options );
	}

	/**
	 * Helper function: get the right format of response errors.
	 *
	 * @param array|WP_Error $response Array or WP_Error or the response.
	 *
	 * @return array Error code and error message.
	 */
	private static function getErrorMessageFromResponse( $response ) {
		$response_error = array();

		if ( is_array( $response ) ) {
			$response_error['error_code']    = $response['response']['code'];
			$response_error['error_message'] = $response['response']['message'];
		} else {
			$response_error['error_code']    = $response->get_error_code();
			$response_error['error_message'] = $response->get_error_message();
		}

		return $response_error;
	}

	/**
	 * Write content to a file.
	 *
	 * @param string $content content to be saved to the file.
	 * @param string $file_path file path where the content should be saved.
	 *
	 * @return string|\WP_Error path to the saved file or WP_Error object with error message.
	 */
	public static function writeFile( $content, $file_path ) {
		// Verify WP file-system credentials.
		$verified_credentials = self::checkWpFileSystemCredentials();

		if ( is_wp_error( $verified_credentials ) ) {
			return $verified_credentials;
		}

		if ( ! ProtectedUploads::putContents( $file_path, $content ) ) {
			return new \WP_Error(
				'failed_writing_file_to_server',
				sprintf( /* translators: %1$s - br HTML tag, %2$s - file path */
					__( 'An error occurred while writing file to your server! Tried to write a file to: %1$s%2$s.', 'kubio' ),
					'<br>',
					$file_path
				)
			);
		}

		// Return the file path on successful file write.
		return $file_path;
	}

	/**
	 * Helper function: check for WP file-system credentials needed for reading and writing to a file.
	 *
	 * @return boolean|\WP_Error
	 */
	private static function checkWpFileSystemCredentials() {
		// Check if the file-system method is 'direct', if not display an error.
		if ( ! ( 'direct' === get_filesystem_method() ) ) {
			return new \WP_Error(
				'no_direct_file_access',
				sprintf( /* translators: %1$s and %2$s - strong HTML tags, %3$s - HTML link to a doc page. */
					__( 'This WordPress site does not have %1$sdirect%2$s write file access. This plugin needs it in order to save the demo import files to the upload directory of your site. You can change this setting with these instructions: %3$s.', 'kubio' ),
					'<strong>',
					'</strong>',
					'<a href="https://wordpress.org/support/article/editing-wp-config-php/#override-of-default-file-permissions" target="_blank">How to set <strong>direct</strong> filesystem method</a>'
				)
			);
		}

		return true;
	}

	public static function sendAjaxError( $message ) {

		if ( is_wp_error( $message ) ) {
			/** @var  \WP_Error $message */

			$data = array();

			foreach ( $message->get_error_codes() as $code ) {
				$data[] = "<strong>$code</strong>: " . $message->get_error_message( $code );
			}

			wp_send_json_error( array( 'error' => $data ) );
		}

		wp_send_json_error( array( 'error' => $message ) );
	}
}
