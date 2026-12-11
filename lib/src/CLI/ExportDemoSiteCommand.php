<?php

namespace Kubio\CLI;

use Kubio\Core\ProtectedUploads;
use Kubio\DemoSites\DemoSites;
use WP_CLI;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ExportDemoSiteCommand {
	/**
	 * Export the website as a Kubio design ( .kds ). The file goes to a protected folder in uploads
	 * ( uploads/kubio/exports-<random>, no web access ), under a name with a random part; the command prints its path.
	 *
	 * ## OPTIONS
	 *
	 * [<name>]
	 * : A name for the file, e.g. my-site. Only the name is used, not a folder. Default: kubio-design.
	 *
	 *
	 * ## EXAMPLES
	 *
	 *     wp kubio:export-design my-site
	 *
	 * @when after_wp_load
	 * @param $args
	 * @param $assoc_args
	 * @throws \WP_CLI\ExitException
	 */
	public function __invoke( $args, $assoc_args ) {
		$name = empty( $args[0] ) ? 'kubio-design' : basename( $args[0] );
		$name = sanitize_file_name( preg_replace( '/\.kds$/i', '', $name ) );
		$name = $name ? $name : 'kubio-design';

		$folder = ProtectedUploads::getFolder( 'exports' );
		if ( is_wp_error( $folder ) ) {
			WP_CLI::error( $folder->get_error_message() );
			return;
		}

		$file = $folder . '/' . ProtectedUploads::randomFileName( $name, 'kds' );

		// The .kds format of the starter sites, read back by wp kubio:import-design
		if ( ! ProtectedUploads::putContents( $file, maybe_serialize( DemoSites::exportDemoSiteContent() ) ) ) {
			WP_CLI::error( "Unable to write '{$file}'." );
			return;
		}

		WP_CLI::success( "Demo site successfully exported to '{$file}'." );
	}
}
