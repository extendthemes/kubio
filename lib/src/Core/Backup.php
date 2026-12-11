<?php

namespace Kubio\Core;

use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Backup {

	const UNIQUE_KEY_IDENTIFIER = 'KUBIO__UNIQUE_KEY_IDENTIFIER';
	private $option_key_base    = '_kubio_bkp';
	private $unique_key;
	private $loaded_backup = null;



	public function __construct() {
		$this->unique_key = get_option( $this->getBackupKey( Backup::UNIQUE_KEY_IDENTIFIER ) );
		if ( ! $this->unique_key ) {
			$this->unique_key = uniqid();
			update_option( $this->getBackupKey( Backup::UNIQUE_KEY_IDENTIFIER ), $this->unique_key, false );
		}
	}

	private function getBackupKey( $key = null ) {

		if ( Backup::UNIQUE_KEY_IDENTIFIER === $key ) {
			return '_kubio_backup_unique_key_id';
		}

		$template = get_stylesheet();
		$key      = $key ? "_{$key}" : '';
		return "{$this->option_key_base}_{$this->unique_key}_$template";
	}


	public function hasBackup( $identifier ) {

		return ! ! $this->getBackupData( $identifier );
	}

	public function backupSiteStructureAndStyle( $identifier ) {

		$backup = array(
			'templates' => $this->getBlockTemplatesData( 'wp_template' ),
			'parts'     => $this->getBlockTemplatesData( 'wp_template_part' ),
			'global'    => kubio_get_global_data_content(),
		);

		try {
			$written_to_file = $this->maybeBackupFile( $identifier, $backup );
			$updated         = update_option( $this->getBackupKey( $identifier ), $backup, false );

			if ( ! ( $written_to_file || $updated ) ) {
				return new \WP_Error( 'kubio_backup_error' );
			}
		} catch ( \Exception $e ) {
			return new \WP_Error( 'kubio_backup_error', $e->getMessage() );
		}

		return true;
	}

	private function getBlockTemplatesData( $post_type = 'wp_template' ) {
		$entities = get_block_templates( array(), $post_type );
		$data     = array();

		foreach ( $entities as $entity ) {
			$data[ $entity->slug ] = array(
				'content' => $entity->content,
				'source'  => get_post_meta( $entity->wp_id, '_kubio_template_source', true ),
				'type'    => $post_type,
			);
		}

		return $data;
	}


	private function putBlockTemplatesData( $entities ) {
		foreach ( $entities as $slug => $entity ) {

			$status = true;

			if ( $entity['type'] === 'wp_template' ) {
				$status = Importer::createTemplate( $slug, $entity['content'], true, $entity['source'] );

			}
			if ( $entity['type'] === 'wp_template_part' ) {
				$status = Importer::createTemplatePart( $slug, $entity['content'], true, $entity['source'] );

			}

			if ( is_wp_error( $status ) ) {
				return new \WP_Error( 'kubio_backup_error' );
			}
		}

		return true;
	}


	/**
	 * The backup file: the protected uploads/kubio/backups-<token> folder, named after the theme and the backup's random
	 * identifier ( see Deactivation ). Only a write creates the folder.
	 *
	 * @return string|\WP_Error
	 */
	private function getBackupFilePath( $identifier, $create = false ) {
		$folder = ProtectedUploads::getFolder( 'backups', $create );

		if ( is_wp_error( $folder ) ) {
			return $folder;
		}

		return $folder . '/' . sanitize_file_name( get_stylesheet() . '-' . $identifier ) . '.json';
	}

	/**
	 * Where Kubio 2.9.6 and older wrote the backup file ( serialized ). Never read again: those backups are restored
	 * from their copy in the database ( the option ), the file is only deleted.
	 */
	private function getLegacyBackupFilePath( $identifier ) {
		$upload_dir = wp_upload_dir( null, false );
		$theme      = get_stylesheet();

		return untrailingslashit( $upload_dir['basedir'] ) . "/kubio-site-backups/{$theme}/{$identifier}.ksb";
	}

	private function maybeBackupFile( $identifier, $content ) {
		$file_path = $this->getBackupFilePath( $identifier, true );

		if ( is_wp_error( $file_path ) ) {
			return false;
		}

		return ProtectedUploads::putContents( $file_path, wp_json_encode( $content ) );
	}

	private function maybeGetContentFromFile( $identifier ) {
		$file_path = $this->getBackupFilePath( $identifier );
		$content   = is_wp_error( $file_path ) ? false : ProtectedUploads::getContents( $file_path );

		if ( ! $content ) {
			return new \WP_Error( 'kubio_backup_error' );
		}

		$data = json_decode( $content, true );

		return is_array( $data ) ? $data : new \WP_Error( 'kubio_backup_error' );
	}

	private function getBackupData( $identifier ) {

		if ( $this->loaded_backup !== null ) {
			return $this->loaded_backup;
		}

		$data = $this->maybeGetContentFromFile( $identifier );
		if ( ! $data || is_wp_error( $data ) ) {
			$data = get_option( $this->getBackupKey( $identifier ), array() );
		}

		$this->loaded_backup = $data;

		return $this->loaded_backup;
	}

	public function deleteBackup( $identifier ) {
		delete_option( $this->getBackupKey( $identifier ) );

		$file_path = $this->getBackupFilePath( $identifier );
		if ( ! is_wp_error( $file_path ) ) {
			wp_delete_file( $file_path );
		}

		wp_delete_file( $this->getLegacyBackupFilePath( $identifier ) );
	}


	public function restoreBackup( $identifier ) {

		$data = $this->getBackupData( $identifier );

		$global_data = Arr::get( $data, 'global', null );

		$status_templates = $this->putBlockTemplatesData( Arr::get( $data, 'templates', array() ) );
		$status_parts     = $this->putBlockTemplatesData( Arr::get( $data, 'parts', array() ) );
		$status_global    = true;

		if ( $global_data ) {
			$status_global = kubio_replace_global_data_content( $global_data );
		}

		if ( is_wp_error( $status_templates ) || is_wp_error( $status_parts ) || is_wp_error( $status_global ) ) {
			return new \WP_Error( 'wp_template_part' );
		}

		return true;
	}
}
